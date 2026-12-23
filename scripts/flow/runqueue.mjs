// node scripts/flow/runqueue.mjs <queue.json> — sends a Flow queue one item at a time: switches Image/Video mode when needed, adds refs, submits, waits ~30 s.
import { execFileSync } from 'child_process'; import fs from 'fs';
const Q = JSON.parse(fs.readFileSync(''+process.argv[2]+''));
const run = (args) => execFileSync('node', args, { encoding: 'utf8', timeout: 120000 });
let mode = null; const done = [];
for (const q of Q) {
  try {
    if (q.mode !== mode) { console.log(run(q.mode === 'image' ? ['scripts/flow/settings.mjs', 'Image', '16:9', 'x1'] : ['scripts/flow/settings.mjs', 'Video', 'Omni 1.1 Flash', 'Ingredients', '720p', '8s', 'x1', '16:9']).trim().split('\n').pop()); mode = q.mode; }
    if (q.refs.length) { let ok = false; for (let k = 0; k < 3 && !ok; k++) { const o = run(['scripts/flow/ingredient.mjs', ...q.refs]); ok = (o.match(/^added/gm) || []).length === q.refs.length; } if (!ok) { console.log(q.id, 'SKIPPED (refs)'); continue; } }
    run(['scripts/flow/submit.mjs', q.prompt, '/tmp/s.png']); done.push(q.id); console.log(q.id, 'submitted', new Date().toISOString().slice(11, 19));
  } catch (e) { console.log(q.id, 'ERROR', String(e).slice(0, 120)); }
  await new Promise((r) => setTimeout(r, (q.mode === "image" ? 8 : 20) * 1000 + Math.random() * 5000));
}
fs.writeFileSync(''+process.argv[2].replace('.json','_sent.json')+'', JSON.stringify(done));
console.log('QUEUE DONE', done.length);
