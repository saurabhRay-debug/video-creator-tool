// node scripts/flow/name_by_caption.mjs <clipsDir> <batch.txt>... — renames every clip whose name is NOT an [ID] (Flow caption
// filenames like "Drone_flying_over_Krishna_river_51bd9349.mp4", left by an interrupted download) to its prompt ID, using the
// same IDF caption→prompt match as get_clips (2026-12-03). Never overwrites an existing <ID>.mp4; prints CHECK when the match is weak.
import fs from 'fs'; import path from 'path';
const [dir, ...batches] = process.argv.slice(2);
const P = {}; for (const b of batches) for (const m of fs.readFileSync(b, 'utf8').matchAll(/^\[([A-Z0-9]+)\]\s*([^\n]+)/gm)) P[m[1].replace(/B$/, '')] = new Set(m[2].toLowerCase().match(/[a-z]+/g));
const ids = Object.keys(P), stem = (w) => w.replace(/(ing|ed|es|s)$/, ''), has = (id, w) => [...P[id]].some((p) => p === w || stem(p) === stem(w));
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mp4') && /_[0-9a-f]{6,}\.mp4$/.test(f))) {   // 2026-12-06: only Flow caption downloads (hash suffix), never local clips like PGFAST.mp4
  const words = [...new Set((f.replace(/_[0-9a-f]{6,}\.mp4$/, '').toLowerCase().match(/[a-z]+/g) || []).filter((w) => w.length > 2))];
  const sc = ids.map((id) => [id, words.reduce((a, w) => { const df = ids.filter((j) => has(j, w)).length; return a + (df && has(id, w) ? 1 / df : 0); }, 0)]).sort((a, b) => b[1] - a[1]);
  const [best, s] = sc[0], sure = s > 0 && s >= 1.5 * (sc[1] ? sc[1][1] : 0), dst = path.join(dir, best + '.mp4');
  if (!(s > 0)) { console.log('skip ', f, '(no caption match)'); continue; }
  if (fs.existsSync(dst)) { console.log('dup  ', f, '→', best, '(already have, kept as is)'); continue; }
  fs.renameSync(path.join(dir, f), dst); console.log(sure ? 'ok   ' : 'CHECK', f, '→', best, s.toFixed(2));
}
