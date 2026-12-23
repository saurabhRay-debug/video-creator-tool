// The team's cinematic file for an episode whose shots live in cues.js:
// cinematic.json + cinematic.md (shot list with times in both language
// versions, FULL/TV, length, characters, dialogue and a ready prompt), and
// the dialogue stems for lip-sync (out/stems/<id>_<lang>.wav).
//
// Usage: node scripts/ep_cinematic.mjs <cues.js> <hiDir> <enDir|-> <outDir> "<Episode title>"
// Pass - as enDir for a Hindi-only episode.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [cuesPath, hiDir, enDir, outDir, title = 'Episode'] = process.argv.slice(2);
const cues = await import(pathToFileURL(resolve(cuesPath)).href);
const { makeTime, shotList, BIBLE } = cues;
const load = (dir, lang) => {
  const beats = JSON.parse(readFileSync(join(dir, 'beats.json'), 'utf8'));
  const words = JSON.parse(readFileSync(join(dir, 'words.json'), 'utf8')).words;
  const lines = JSON.parse(readFileSync(join(dir, 'lines.json'), 'utf8')).filter((l) => !l.cut);
  return { dir, lang, lines, shots: shotList(makeTime(beats, words, lang)) };
};
const V = enDir === '-' ? [load(hiDir, 'hi')] : [load(hiDir, 'hi'), load(enDir, 'en')];
const EN = V.length > 1;
const ts = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const STYLE = 'Ultra high quality Netflix-style cinematic shot, ultra rich vibrant color, 16:9.';
const CAMERA = 'Camera: no zoom; a locked-off frame or a short sideways tracking move; one clear action; every face seen from the front and clearly lit; no back views, no silhouettes, no faces in shadow.';
// dialogue: the speaker and the one he talks to are face to face in the same frame (user, Ep 4 v2)
const CAMERA_TALK = 'Camera: no zoom; a locked-off two-shot (or a short sideways track) with the speakers face to face in the same frame, each face in clear three-quarter view and well lit; no back views, no silhouettes, no cutting between separate close-ups.';
const LOOK = 'Hand-made film look, not AI: natural light, real textures (dust, sweat, smoke, cloth), slight film grain, practical fire and torchlight, believable crowds; no glossy plastic skin, no morphing. No gore.';
// cues.js may export PERIOD (shot id → place and year) and ROLE (speaker → role word); Ep 1 has neither.
const PERIOD = cues.PERIOD ?? ((id) => (['C33', 'C34', 'C35'].includes(id) ? 'Bastar (central India), 1779' : 'Jungle Mahals, western Bengal, 1767–1805'));

mkdirSync(join(outDir, 'out', 'stems'), { recursive: true });
const shots = V[0].shots.map((s, i) => {
  const e = EN ? V[1].shots[i] : s;
  const who = s.chars.map((k) => BIBLE[k]);
  // a dialogue shot holds one line (beat) or a whole conversation (beats [a, b])
  const span = s.beats ? Array.from({ length: s.beats[1] - s.beats[0] + 1 }, (_, j) => s.beats[0] + j) : [s.beat];
  const linesOf = (v) => span.map((b) => v.lines.find((l) => l.beat === b)).filter(Boolean);
  const hiLines = s.dialogue ? linesOf(V[0]) : [], enLines = s.dialogue && EN ? linesOf(V[1]) : [];
  const hiLine = hiLines[0] ?? null, enLine = enLines[0] ?? null;
  const speakerKey = hiLine?.speaker;
  let say = '';
  if (s.dialogue) {
    const ROLE = cues.ROLE ?? { british: 'officer', durjan: 'chieftain', daroga: 'daroga', paik: 'old guard', jagannath: 'older zamindar', lal: 'young fighter', rani: 'queen', ajmer: 'prince' };
    const facing = s.with || hiLines.length > 1;
    say = hiLines.map((l, j) => {
      const voice = l.speaker === 'british' ? ' (in Hindi, with a British accent)' : ' (in Hindi)';
      const to = s.with ? ` to the ${ROLE[s.with] ?? 'other'}` : '';
      return ` ${j ? 'Then the' : 'The'} ${ROLE[l.speaker] ?? 'speaker'} says${facing ? to : ', face to camera,'}${voice}: "${l.text}"${enLines[j] ? ` (English version line: "${enLines[j].text}")` : ''}`;
    }).join('');
  }
  const cam = s.dialogue && (s.with || hiLines.length > 1) ? CAMERA_TALK : CAMERA;
  const prompt = `${STYLE} ${PERIOD(s.id)}. ${s.place[0].toUpperCase()}${s.place.slice(1)}. ${who.map((w) => w[1][0].toUpperCase() + w[1].slice(1)).join('. ')}${who.length ? '. ' : ''}Action: ${s.action}.${say} ${cam} ${LOOK} Length: ${s.dialogue ? `${Math.ceil(Math.max(s.dur, e.dur))} s (dialogue)` : `${s.len} s`}.`;
  // stems: the dialogue span of both versions
  const stems = {};
  if (s.dialogue) for (const [v, sh] of EN ? [[V[0], s], [V[1], e]] : [[V[0], s]]) {
    const f = join(outDir, 'out', 'stems', `${s.id}_${v.lang}.wav`);
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', sh.start.toFixed(3), '-t', sh.dur.toFixed(3), '-i', join(v.dir, 'voice.mp3'), '-ac', '1', '-ar', '48000', f]);
    stems[v.lang] = `out/stems/${s.id}_${v.lang}.wav`;
  }
  return {
    id: s.id, type: s.type, dialogue: s.dialogue, length: s.dialogue ? 'dialogue' : `${s.len} s`,
    hi: { in: +s.start.toFixed(2), out: +s.end.toFixed(2), dur: +s.dur.toFixed(2) },
    en: { in: +e.start.toFixed(2), out: +e.end.toFixed(2), dur: +e.dur.toFixed(2) },
    characters: s.chars.map((k) => BIBLE[k][0]), place: s.place, action: s.action,
    line: s.dialogue ? { speaker: speakerKey, hi: hiLine.text, en: enLine?.text ?? null } : null,
    lines: s.dialogue ? hiLines.map((l, j) => ({ speaker: l.speaker, hi: l.text, en: enLines[j]?.text ?? null })) : null,
    overlay: s.type === 'TV' ? { hi: `out/overlays/overlay_${s.id}_hi.mov`, en: `out/overlays/overlay_${s.id}_en.mov` } : null,
    stems: s.dialogue ? stems : null, prompt,
  };
});
writeFileSync(join(outDir, 'cinematic.json'), JSON.stringify({ title, bible: BIBLE, shots }, null, 1));

const full = shots.filter((s) => s.type === 'FULL').length, tv = shots.length - full;
const sum = (v) => shots.reduce((a, s) => a + s[v].dur, 0);
let md = `# ${title} · cinematic shots for the team

${shots.length} shots: ${full} FULL (whole screen) and ${tv} TV (a 16:9 window, 880×495 px at x 80, y 292, with the type on the right). Cinematic time: ${ts(sum('hi'))} in the Hindi version, ${ts(sum('en'))} in the English version.

**Rules:** every shot is 4 s or 6 s; a dialogue shot is as long as its line (never more than 8 s), and a conversation shot holds the whole exchange (up to 15 s). In every dialogue the speaker and the one he talks to are **face to face in the same frame**, never in separate shots. Slots start and end with a fast fade (0.15 s, through black); no slides or wipes. Paste any prompt below into Flow (Veo) as it is, or paste this whole file into Claude to get new variants. Character names are only in the headers; the prompts describe people by appearance.

**Files:** my versions \`out/<episode>_hi.mp4\` and \`_en.mp4\` (every slot animated, ready to ship). For each TV shot, \`out/overlays/overlay_<id>_<lang>.mov\` is the frame and the type with the window cut out: put your clip under it at the same in-time. For each dialogue shot, \`out/stems/<id>_<lang>.wav\` is the line for lip-sync.

| Shot | Type | Length | Hindi in–out | English in–out | Characters |
|---|---|---|---|---|---|
${shots.map((s) => `| ${s.id} | ${s.type} | ${s.dialogue ? `dialogue ${s.hi.dur.toFixed(1)} / ${s.en.dur.toFixed(1)} s` : s.length} | ${ts(s.hi.in)}–${ts(s.hi.out)} | ${ts(s.en.in)}–${ts(s.en.out)} | ${s.characters.join(', ') || '—'} |`).join('\n')}

## Character bible (appearance only)

| Character | Description for prompts |
|---|---|
${Object.values(BIBLE).map(([n, d]) => `| **${n}** | ${d} |`).join('\n')}

## Shots
`;
for (const s of shots) {
  md += `
### ${s.id} · ${s.type} · ${s.dialogue ? 'dialogue' : s.length} · Hindi ${ts(s.hi.in)}–${ts(s.hi.out)} · English ${ts(s.en.in)}–${ts(s.en.out)}
**Characters:** ${s.characters.join(', ') || 'none (place only)'}
**What happens:** ${s.action}.
${s.line ? `**Dialogue (Hindi):** ${s.lines.map((l) => (s.lines.length > 1 ? `${l.speaker}: ` : '') + l.hi).join(' / ')}  \n**Dialogue (English version):** ${s.line.en}  \n**Stems:** \`${s.stems.hi}\`, \`${s.stems.en}\`  \n` : ''}${s.overlay ? `**Overlay:** \`${s.overlay.hi}\`, \`${s.overlay.en}\`  \n` : ''}
> ${s.prompt}
`;
}
writeFileSync(join(outDir, 'cinematic.md'), md);
console.log(`cinematic.md/json: ${shots.length} shots (${full} FULL, ${tv} TV), stems for ${shots.filter((s) => s.dialogue).length} dialogue shots`);
