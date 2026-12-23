// Sends the B-roll brief of Tribal Revolts episodes to the CMS: one slot per cinematic shot
// (C01 → B01, …) with scene number, in/out (m:ss, Hindi film), duration, what, type, the
// text-to-video prompt, transition and mood. The team then uploads each clip on its slot
// (attach field "broll", slot "B01"). Sending the brief again replaces the list.
//
// Usage: node --env-file=.env scripts/cms_tribal_broll.mjs <episodeNo> [...] [--dry]
// Scene numbers follow the scene list of the script/scenes files: cinematic shots plus the
// motion-graphic stretches between them (a gap under 1 s is no scene). The key comes from CMS_KEY.
import { readFileSync } from 'node:fs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2), dry = args.includes('--dry');
const nums = args.map(Number).filter(Boolean), key = process.env.CMS_KEY;
if (!key || !nums.length) { console.error('usage: node --env-file=.env scripts/cms_tribal_broll.mjs <episodeNo> ... [--dry]'); process.exit(1); }
const S = 'videos/tribal-revolts/';
const title = JSON.parse(readFileSync(`${S}cms_content.json`, 'utf8')).show.title;
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
// mood from the music cue under the shot
const MOOD = [[/storm|battle|war|attack/, 'tense, action'], [/calm|story|land/, 'calm, warm'], [/rise|build|open/, 'rising tension'], [/legacy|hope|outro/, 'hopeful'], [/teaser/, 'suspense'], [/sad|loss/, 'sad'], [/theme/, 'epic']];

async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 240)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}

function brief(no) {
  const D = `${S}ep${no}/`;
  const cine = json(D + 'cinematic.json'), beats = json(D + 'beats.json'), music = json(D + 'music_plan.json');
  const shots = [...cine.shots].sort((a, b) => a.hi.in - b.hi.in);
  const sceneNo = {};
  let n = 0, t0 = 0;
  for (const s of shots) { if (s.hi.in - t0 >= 1) n++; sceneNo[s.id] = ++n; t0 = s.hi.out; }
  const moodAt = (t) => {
    const i = beats.findIndex((b) => t >= b.start && t < b.end) + 1 || beats.length;
    const cue = music.findLast((p) => i >= p.fromBeat && i <= p.toBeat)?.cue ?? '';
    return MOOD.find(([re]) => re.test(cue))?.[1] ?? 'cinematic';
  };
  return shots.map((s) => ({
    id: s.id.replace(/^C/, 'B'), scene: sceneNo[s.id], in: ts(s.hi.in), out: ts(s.hi.out), duration: +(s.hi.out - s.hi.in).toFixed(1),
    what: `${s.id} · ${s.type === 'TV' ? 'TV window (880×495 at x 80, y 292)' : 'full screen'}${s.dialogue ? ' · dialogue, lip-sync to stem ' + s.id : ''}: ${s.action}`,
    type: 'AI video', prompt: s.prompt, transition: 'fade in from black and out to black, 0.15 s, inside the slot', mood: s.dialogue ? 'dramatic dialogue' : moodAt(s.hi.in),
    notes: `${s.place}. Characters: ${(s.characters ?? []).join(', ')}. No zoom inside the slot; the clip's own audio is not used.`,
  }));
}

await api('GET', 'ping');
for (const no of nums) {
  const brollBrief = brief(no);
  console.log(`ep ${no}: ${brollBrief.length} slots (${brollBrief[0].id}–${brollBrief.at(-1).id})`);
  await api('POST', 'episode', { show: { title }, episode: { no, brollBrief }, ...(dry ? { dryRun: true } : {}) });
}
console.log('done');
