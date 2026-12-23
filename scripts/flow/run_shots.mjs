// node scripts/flow/run_shots.mjs <shots.json> [startId] — paced submits (60–100 s apart): add ref ingredients, submit prompt.
// Stops when Flow shows a new "unusual activity" failure. Logs to stdout.
import { execFileSync } from 'child_process'; import fs from 'fs';
import { flowPage, sleep } from './lib.mjs';
const [file, start] = process.argv.slice(2); let shots = JSON.parse(fs.readFileSync(file, 'utf8'));
if (start) shots = shots.slice(shots.findIndex((s) => s.id === start));
const fails = async () => { const { browser, page } = await flowPage(); const n = await page.evaluate(() => (document.body.innerText.match(/unusual activity/g) || []).length); browser.disconnect(); return n; };
let base = await fails();
for (const s of shots) {
  if (s.refs.length) console.log(execFileSync('node', ['scripts/flow/ingredient.mjs', ...s.refs]).toString().trim().replace(/\n/g, ' · '));
  console.log(execFileSync('node', ['scripts/flow/submit.mjs', s.prompt, '/tmp/flow_run.png']).toString().trim(), s.id, new Date().toLocaleTimeString());
  await sleep(60000 + Math.random() * 40000);
  const f = await fails(); if (f > base) { console.log('STOP: unusual activity after', s.id); process.exit(2); }
}
console.log('ALL SUBMITTED');
