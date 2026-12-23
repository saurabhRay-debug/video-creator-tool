// Joins the stills in videos/<slug>/qa/ into contact sheets for review.
//
// Usage: node scripts/sheet.mjs videos/<slug> [perSheet=6] [width=360]
// Writes videos/<slug>/qa/sheet_N.jpg, stills in time order.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const [dir, per = 6, width = 360] = process.argv.slice(2);
const qa = join(dir, 'qa');
const stills = readdirSync(qa)
  .filter((f) => /^still_[\d.]+\.png$/.test(f))
  .sort((a, b) => parseFloat(a.slice(6)) - parseFloat(b.slice(6)));

for (let s = 0; s * per < stills.length; s++) {
  const group = stills.slice(s * per, s * per + Number(per));
  const inputs = group.flatMap((f) => ['-i', join(qa, f)]);
  const scaled = group.map((_, i) => `[${i}]scale=${width}:-2[v${i}]`).join(';');
  const stack = group.length > 1 ? `${group.map((_, i) => `[v${i}]`).join('')}hstack=${group.length}` : '[v0]null';
  const out = join(qa, `sheet_${s}.jpg`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', `${scaled};${stack}`, '-q:v', '3', out], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status);
  console.log(`${out}: ${group.join(' ')}`);
}
