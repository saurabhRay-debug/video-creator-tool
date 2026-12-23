// Writes sfx_plan.json for one or more language versions of an episode whose
// timing lives in a cues.js module (see videos/tribal-revolts/ep1/cues.js).
//
// Usage: node scripts/ep_plans.mjs <cues.js> <dir>:<lang> [<dir>:<lang> ...]
// Each sfx hit becomes { beat: 1, offset: <seconds>, sfx, gain } so mix.mjs
// places it at the same second video.js shakes the frame.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [cuesPath, ...targets] = process.argv.slice(2);
if (!cuesPath || !targets.length) { console.error('usage: node scripts/ep_plans.mjs <cues.js> <dir>:<lang> ...'); process.exit(1); }
const { makeTime, shotList, moments, sfxList } = await import(pathToFileURL(resolve(cuesPath)).href);
for (const tg of targets) {
  const [dir, lang] = tg.split(':');
  const beats = JSON.parse(readFileSync(join(dir, 'beats.json'), 'utf8'));
  const words = JSON.parse(readFileSync(join(dir, 'words.json'), 'utf8')).words;
  const tm = makeTime(beats, words, lang), shots = shotList(tm), M = moments(tm);
  const b0 = beats[0].start;
  const plan = sfxList(tm, shots, M).map((h) => ({ beat: 1, offset: +(h.t - b0).toFixed(3), sfx: h.sfx, gain: h.gain }));
  writeFileSync(join(dir, 'sfx_plan.json'), JSON.stringify(plan, null, 1));
  console.log(`${dir}: ${plan.length} sfx hits, ${shots.length} shots`);
}
