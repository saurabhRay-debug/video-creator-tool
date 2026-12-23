// Writes each episode's script document as Markdown and uploads it to the Content Studio CMS
// as the episode's script file (attach field "scriptFile").
//
// Usage: CMS_KEY=… node scripts/cms_scriptmd.mjs videos/<series> [--episode N]… [--local]
//   --local   only write <ep dir>/epN_script.md, don't upload
//
// The document has: what the episode is about (EN + HI), how its visuals are made (style,
// engine, voices, sound, rebuild commands), a scene-by-scene B-roll brief (time range, what is
// on screen, how to make it, on-screen text, the B-roll stills of that scene) and the full
// timed script. Sources: <dir>/cms_content.json (scenes + make maps per episode), lines.json,
// beats.json, voices.json, video.js and qa/still_*.png. The key is never stored.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { scriptBuilder } from './cms_script.mjs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2);
const dir = args[0];
const local = args.includes('--local');
const key = process.env.CMS_KEY;
if (!dir || (!key && !local)) { console.error('usage: CMS_KEY=… node scripts/cms_scriptmd.mjs videos/<series> [--episode N] [--local]'); process.exit(1); }
const only = args.flatMap((a, i) => (a === '--episode' ? [Number(args[i + 1])] : []));
const content = JSON.parse(readFileSync(join(dir, 'cms_content.json'), 'utf8'));
const show = content.show;
const buildScript = scriptBuilder(dir, { ...content.speakers }, new Set(content.vo || ['narrator']));

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const cell = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const ranges = (map) => Object.entries(map || {}).map(([r, text]) => { const [a, b = a] = r.split('-').map(Number); return { a, b, text }; }).sort((x, y) => x.a - y.a);

for (const ep of content.episodes) {
  if (only.length && !only.includes(ep.no)) continue;
  const p = (f) => join(dir, ep.dir, f);
  const beats = JSON.parse(readFileSync(p('beats.json'), 'utf8'));
  const lines = JSON.parse(readFileSync(p('lines.json'), 'utf8'));
  const voices = JSON.parse(readFileSync(p('voices.json'), 'utf8'));
  const script = buildScript(ep.dir, ep.scenes);
  const stills = readdirSync(p('qa')).filter((f) => /^still_[\d.]+\.png$/.test(f)).map((f) => parseFloat(f.slice(6))).sort((a, b) => a - b);
  const dur = beats.at(-1).end;
  const make = Object.fromEntries(ranges(ep.make).map((r) => [`${r.a}-${r.b}`, r.text]));
  const L = [];
  L.push(`# Episode ${ep.no} · ${ep.titleHi} · ${ep.titleEn}`, '');
  L.push(`**Show:** ${show.title} / ${show.titleHi} · ${show.type === 'horizontal' ? '16:9, 1920x1080' : '9:16'} · ${mmss(dur)} · ${lines.length} lines · 30 fps`, '');
  L.push('## 1. What this episode is about', '');
  L.push(`**English.** ${ep.descEn}`, '', `**हिन्दी।** ${ep.descHi}`, '');
  L.push('**Topic (EN).** ' + ep.topic, '', '**टॉपिक (HI)।** ' + ep.topicHi, '');
  L.push('**You will learn:**', ...ep.learn.map((x, i) => `- ${x} / ${ep.learnHi[i] || ''}`), '');
  L.push('**Key points:**', ...ep.keyPoints.map((x, i) => `- ${x}  \n  ${ep.keyPointsHi[i] || ''}`), '');
  if (ep.facts?.length) L.push('**Facts to keep straight:**', ...ep.facts.map((x, i) => `- ${x} / ${ep.factsHi[i] || ''}`), '');

  L.push('## 2. How the visuals are made', '');
  L.push(show.videoStyle, '');
  L.push('**Engine.** Everything is drawn in code, no stock images and no AI images. 3D world: Three.js through `engine/cartoon.js` (toon shading with ink outlines, depth of field, bloom; `cast()` ball-head characters with painted faces that swap through a blink; `perform()` gestures that land just before their word; `playShots()` camera shots with 6-frame dissolves; `counter()` rolling drums). Series kit: `engine/scikit.js` (props, `introCard`, `checklist`, `termChip`, `wordSplit`, `vsCard`, `speakerTag`, `quizCard`, `branchBoard`, `nextCard`, `hud`). Every event is timed to a spoken word with `T(beat, word)`.', '');
  L.push('**Rules.** No presenter on screen, no bottom subtitles, no face close-ups: wide scenes, slow camera moves through the scene. Facts appear as objects and big highlighted type. The "आज के 5 पॉइंट" checklist ticks each point the moment it is clear. Never show or name the source book.', '');
  L.push('**Voices (ElevenLabs, eleven_v4).**', '', '| speaker | voice | id |', '|---|---|---|');
  for (const [k, v] of Object.entries(voices)) L.push(`| ${content.speakers?.[k] || k} | ${cell(v.name)} | \`${v.id}\` |`);
  L.push('', '**Sound.** Music cues from the series pack (s_open for the hook, s_outro under the intro, s_lab for the lesson, s_quiz for the quiz, s_outro for the cliffhanger) at about -18 LU under the voice; SFX on visible actions only (pops, whooshes, dings on ticks, stamps on numbers). Plans: `sfx_plan.json`, `music_plan.json`. Mix: `scripts/mix.mjs`, master -14 LUFS.', '');
  L.push('**Rebuild.**', '', '```bash', `node --env-file=.env scripts/dialogue.mjs ${dir}/${ep.dir}`, `node scripts/beats.mjs ${dir}/${ep.dir}`, `node render.mjs ${dir.replace(/^videos\//, '')}/${ep.dir} --check`, `node render.mjs ${dir.replace(/^videos\//, '')}/${ep.dir} --stills 10,60,120`, `node scripts/mix.mjs ${dir}/${ep.dir}`, `node render.mjs ${dir.replace(/^videos\//, '')}/${ep.dir} --workers 4`, '```', '');

  L.push('## 3. Scene-by-scene B-roll brief', '');
  L.push('Each scene: when it plays, what is on screen, how to make it, the on-screen text, and the B-roll stills (uploaded to this episode\'s B-roll list with the same names).', '');
  for (const r of ranges(ep.scenes)) {
    const t0 = beats[r.a - 1].start, t1 = beats[Math.min(r.b, beats.length) - 1].end;
    const shots = [...new Set(script.slice(r.a - 1, r.b).map((x) => x.shot).filter(Boolean))];
    const own = stills.filter((t) => t >= t0 && t < t1);
    L.push(`### Beats ${r.a === r.b ? r.a : `${r.a}–${r.b}`} · ${mmss(t0)}–${mmss(t1)}`, '');
    L.push(`**On screen:** ${r.text}`, '');
    if (make[`${r.a}-${r.b}`]) L.push(`**How to make it:** ${make[`${r.a}-${r.b}`]}`, '');
    if (shots.length) L.push(`**On-screen text:** ${shots.join(' | ')}`, '');
    L.push(`**Voice:** ${script.slice(r.a - 1, r.b).map((x) => `${x.sp}: "${x.d}"`).join(' ')}`, '');
    if (own.length) L.push(`**B-roll stills:** ${own.map((t) => `\`ep${ep.no}_scene_${String(t.toFixed(1)).padStart(5, '0')}s.jpg\` (${t.toFixed(1)} s)`).join(', ')}`, '');
  }

  L.push('## 4. Full script', '');
  L.push('| # | time | speaker | dialogue | scene | on-screen text |', '|---|---|---|---|---|---|');
  script.forEach((x, i) => L.push(`| ${i + 1} | ${mmss(x.t)} | ${cell(x.sp)} | ${cell(x.d)}${lines[i].pause ? ` *(pause ${lines[i].pause} s before)*` : ''} | ${cell(x.s)} | ${cell(x.shot)} |`));
  L.push('', `*Generated from the project files for the Content Studio CMS.*`, '');
  const md = L.join('\n');
  const out = p(`ep${ep.no}_script.md`);
  writeFileSync(out, md);
  console.log(`Ep ${ep.no}: wrote ${out} (${(md.length / 1024).toFixed(1)} KB)`);
  if (local) continue;
  // CMS storage serves text/plain without a charset, so browsers would read the Hindi as
  // Latin-1; a UTF-8 BOM makes them decode it as UTF-8. (text/markdown and a charset in the
  // type are refused by the CMS.)
  const res = await fetch(`${BASE}/upload/inline`, {
    method: 'POST', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `ep${ep.no}_script.md`, type: 'text/plain', b64: Buffer.from(`\uFEFF${md}`).toString('base64'), attach: { show: { title: show.title }, episodeNo: ep.no, field: 'scriptFile' } }),
  });
  const text = await res.text();
  console.log(`Ep ${ep.no} scriptFile ${res.status}: ${text.slice(0, 400)}`);
  if (!res.ok) process.exitCode = 1;
}
