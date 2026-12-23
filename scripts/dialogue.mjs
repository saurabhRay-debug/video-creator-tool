// Multi-voice TTS: one voice per character, joined into one voice track.
//
// Usage: node --env-file=.env scripts/dialogue.mjs videos/<slug> [--force]
//
// Reads  lines.json   [{ beat, speaker, text }]   one entry per beat, in order
//        voices.json  { speaker: { id, stability? } }
// Writes narration.txt (one line per beat, for beats.mjs), voice.mp3 and
//        words.json ({ words, speakers }, same shape tts.mjs writes).
//
// Lines in a row from the same speaker go into one call, so the voice keeps
// its flow across them. Each call is cached in parts/ under a hash of its
// text, voice and model: changing one line only re-buys that run.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://api.elevenlabs.io/v1';
const key = process.env.ELEVENLABS_API_KEY;
const dir = process.argv[2];
const force = process.argv.includes('--force');
if (!key || !dir) fail('usage: node --env-file=.env scripts/dialogue.mjs videos/<slug> [--force]');
const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_v4';

const lines = JSON.parse(readFileSync(join(dir, 'lines.json'), 'utf8'));
const voices = JSON.parse(readFileSync(join(dir, 'voices.json'), 'utf8'));
// Silence between two speakers, and the same around a character line so a
// reply does not land on the end of the narrator's sentence.
const GAP = 0.35;

const runs = [];
for (const l of lines) {
  if (!voices[l.speaker] || l.speaker === '_track') fail(`no voice for speaker "${l.speaker}" (beat ${l.beat})`);
  const last = runs.at(-1);
  if (last && last.speaker === l.speaker) last.lines.push(l);
  else runs.push({ speaker: l.speaker, lines: [l] });
}

mkdirSync(join(dir, 'parts'), { recursive: true });
let chars = 0, bought = 0;
for (const r of runs) {
  const v = voices[r.speaker];
  r.text = r.lines.map((l) => l.text).join('\n');
  const settings = { stability: v.stability ?? 0.5, similarity_boost: 0.75 };
  if (v.speed) settings.speed = v.speed; // ElevenLabs speed 0.7–1.2, e.g. a fast sales hook

  // `language` in voices.json = ElevenLabs language_code (the "भाषा" option), e.g. "en" so English number words stay English.
  r.hash = createHash('sha256').update(JSON.stringify(v.language ? [modelId, v.id, settings, r.text, v.language] : [modelId, v.id, settings, r.text])).digest('hex').slice(0, 16);
  r.mp3 = join(dir, 'parts', `${r.hash}.mp3`);
  r.json = join(dir, 'parts', `${r.hash}.json`);
  chars += r.text.length;
  if (!force && existsSync(r.mp3) && existsSync(r.json)) continue;
  const res = await fetch(`${API}/text-to-speech/${v.id}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: r.text, model_id: modelId, voice_settings: settings, ...(v.language ? { language_code: v.language } : {}) }),
  });
  if (!res.ok) fail(`TTS failed for ${r.speaker} (beat ${r.lines[0].beat}): ${res.status} ${await res.text()}`);
  const data = await res.json();
  writeFileSync(r.mp3, Buffer.from(data.audio_base64, 'base64'));
  writeFileSync(r.json, JSON.stringify(data.alignment));
  bought += r.text.length;
  console.log(`${r.speaker.padEnd(9)} beats ${r.lines[0].beat}-${r.lines.at(-1).beat}: ${r.text.length} chars`);
}

// Same word split as tts.mjs: characters joined, split on whitespace.
function toWords(a) {
  const out = [];
  let cur = null;
  for (let i = 0; i < a.characters.length; i++) {
    if (/\s/.test(a.characters[i])) { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) cur = { word: '', start: a.character_start_times_seconds[i], end: 0 };
    cur.word += a.characters[i];
    cur.end = a.character_end_times_seconds[i];
  }
  if (cur) out.push(cur);
  return out;
}
const probe = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString());

// Lay the runs end to end with a gap, shift each run's word times by its start.
const words = [], speakers = [];
const inputs = [], filters = [];
let t = 0;
runs.forEach((r, i) => {
  const ws = toWords(JSON.parse(readFileSync(r.json, 'utf8')));
  for (const w of ws) words.push({ word: w.word, start: +(w.start + t).toFixed(3), end: +(w.end + t).toFixed(3) });
  for (const l of r.lines) speakers.push(r.speaker);
  inputs.push('-i', r.mp3);
  const ms = Math.round(t * 1000);
  // `fx` in voices.json: an extra ffmpeg audio filter for one speaker (e.g. temple reverb for a rishi).
  const fx = voices[r.speaker].fx ? `${voices[r.speaker].fx},` : '';
  filters.push(`[${i}]aresample=44100,${fx}adelay=${ms}|${ms}[a${i}]`);
  t += probe(r.mp3) + GAP;
});
let duration = t - GAP;

// Free edits on the joined track (no new TTS), in source time:
// - `pause` on a line puts that many seconds of silence before it (a quiz
//   beat that needs thinking time);
// - `cut: true` drops a line's audio. Its text stays in the run, so the
//   cache still hits: a script can be shortened after the voice was bought;
// - `_track: { tempo }` in voices.json speeds the whole track up (atempo,
//   pitch kept) and scales the word times with it.
// `_track.smooth` (owner 2026-11-12, Ch 2 Ep 2: Ep 1 voice had audible cuts at the joins): cut a little AFTER the last word's
// end (alignment ends early, the mid-gap cut clipped word tails / breaths) and fade every join in/out, so no seam clicks.
const SMOOTH = !!voices._track?.smooth;
const gapAt = (j) => {
  if (j <= 0) return 0; if (j >= words.length) return duration;
  const a = words[j - 1].end, b = words[j].start, mid = (a + b) / 2;
  return SMOOTH ? Math.max(mid, Math.min(a + 0.12, b - 0.02)) : mid;
};
const edits = [], kept = [], keptSpeakers = [], drop = new Set();
let wi = 0;
lines.forEach((l, li) => {
  const n = l.text.trim().split(/\s+/).length;
  if (l.cut) {
    edits.push({ pos: gapAt(wi), to: gapAt(wi + n) });
    for (let j = wi; j < wi + n; j++) drop.add(j);
  } else {
    if (l.pause && wi > 0) edits.push({ pos: gapAt(wi), len: l.pause });
    kept.push(l); keptSpeakers.push(speakers[li]);
  }
  wi += n;
});
edits.sort((x, y) => x.pos - y.pos);
const segs = [];
let prev = 0;
for (const e of edits) {
  if (e.pos > prev) segs.push({ a: prev, b: e.pos });
  if (e.len) { segs.push({ len: e.len }); prev = Math.max(prev, e.pos); } else prev = Math.max(prev, e.to);
}
if (duration > prev) segs.push({ a: prev, b: duration });
const segLen = (g) => (g.len ?? g.b - g.a);
const tempo = voices._track?.tempo ?? 1;
const mapT = (s) => {
  let acc = 0;
  for (const g of segs) { if (!g.len && s >= g.a && s <= g.b) return (acc + s - g.a) / tempo; acc += segLen(g); }
  return acc / tempo;
};
const outWords = words.filter((_, j) => !drop.has(j)).map((w) => ({ word: w.word, start: +mapT(w.start).toFixed(3), end: +mapT(w.end).toFixed(3) }));
duration = segs.reduce((x, g) => x + segLen(g), 0) / tempo;

let filter = `${filters.join(';')};${runs.map((_, i) => `[a${i}]`).join('')}amix=inputs=${runs.length}:normalize=0,atrim=0:${(t - GAP).toFixed(3)}`;
const srcSegs = segs.filter((g) => !g.len);
filter += `,asplit=${srcSegs.length}${srcSegs.map((_, i) => `[p${i}]`).join('')}`;
const parts = [];
let si = 0;
segs.forEach((g, i) => {
  if (g.len) { filter += `;anullsrc=r=44100:cl=mono,atrim=0:${g.len}[z${i}]`; parts.push(`[z${i}]`); }
  else { const L = g.b - g.a, F = SMOOTH ? `,afade=t=in:d=${Math.min(0.025, L / 4).toFixed(3)},afade=t=out:st=${Math.max(0, L - 0.04).toFixed(3)}:d=${Math.min(0.04, L / 4).toFixed(3)}` : ''; filter += `;[p${si++}]atrim=${g.a.toFixed(3)}:${g.b.toFixed(3)},asetpts=PTS-STARTPTS${F}[s${i}]`; parts.push(`[s${i}]`); }
});
filter += `;${parts.join('')}concat=n=${parts.length}:v=0:a=1${tempo !== 1 ? `,atempo=${tempo}` : ''}[out]`;
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-map', '[out]', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '160k', join(dir, 'voice.mp3')], { stdio: 'inherit' });
if (ff.status !== 0) fail('ffmpeg join failed');

writeFileSync(join(dir, 'narration.txt'), kept.map((l) => l.text).join('\n') + '\n');
writeFileSync(join(dir, 'words.json'), JSON.stringify({ modelId, duration, speakers: keptSpeakers, words: outWords }, null, 1));
console.log(`voice.mp3: ${duration.toFixed(2)} s, ${outWords.length} words, ${runs.length} runs, ${chars} chars total, ${bought} chars bought now`);

function fail(msg) { console.error(msg); process.exit(1); }
