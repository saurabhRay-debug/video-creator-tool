// node scripts/flow/dl_verified.mjs <clipsDir> ID1 ID2 ...   (2026-12-04, replaces the blind get_ids.sh rename)
// Flow names every download after the clip's title ("Pilgrims_praying_at_Golden_Temple_ab12cd34.mp4"), and the page shows
// that same title next to the row's "[ID] prompt". So: read title per ID from the page, download with row_dl into a temp
// folder, and save ONLY when the file name starts with that ID's title. A file whose title belongs to another wanted ID is
// saved under that ID instead. Nothing is ever saved under a wrong name. Waits (45 s rounds, up to 30 min) until all are saved.
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { flowPage } from './lib.mjs';
const [dir, ...ids] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
async function titles() {
  const { browser, page } = await flowPage();
  const t = await page.evaluate(() => document.body.innerText); browser.disconnect();
  const out = {};
  for (const id of ids) {
    const i = t.indexOf(`[${id}]`); if (i < 0) continue;
    const before = t.slice(Math.max(0, i - 400), i);
    const m = [...before.matchAll(/play_circle\s*\n?\s*([^\n]+?)\s*\n?\s*download/g)].pop();   // "play_circle <Title> download"
    const failed = /Failed|violate our policies/.test(before.slice(-300));
    out[id] = { title: m ? m[1].trim() : null, failed };
  }
  return out;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let round = 1; round <= 40; round++) {
  const miss = ids.filter((id) => !fs.existsSync(path.join(dir, `${id}.mp4`)));
  if (!miss.length) { console.log('ALL DONE'); break; }
  const T = await titles();
  for (const id of miss) {
    const info = T[id];
    if (!info) { console.log(id, 'not on page'); continue; }
    if (info.failed && !info.title) { console.log(id, 'FAILED in Flow (policy) — skip'); continue; }
    if (!info.title) continue;   // still generating
    const tmp = path.join(dir, `_dl_${id}`); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
    try { execFileSync('node', ['scripts/flow/row_dl.mjs', tmp, '/tmp/rowdl.png', id], { stdio: 'pipe', timeout: 180000 }); } catch {}
    const f = fs.readdirSync(tmp).find((x) => x.endsWith('.mp4'));
    if (f) {
      if (f === `${id}.mp4`) { fs.renameSync(path.join(tmp, f), path.join(dir, `${id}.mp4`)); console.log(`saved ${id} (untitled file — CHECK BY EYE)`); fs.rmSync(tmp, { recursive: true, force: true }); continue; }
      const owner = Object.keys(T).find((k) => T[k].title && norm(f).startsWith(norm(T[k].title)));
      if (owner && !fs.existsSync(path.join(dir, `${owner}.mp4`))) { fs.renameSync(path.join(tmp, f), path.join(dir, `${owner}.mp4`)); console.log(`saved ${owner} ← "${f}"${owner !== id ? ` (asked for ${id})` : ''}`); }
      else console.log(`dropped "${f}" (asked ${id}, title match: ${owner || 'none'})`);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const left = ids.filter((id) => !fs.existsSync(path.join(dir, `${id}.mp4`)) && !(T[id]?.failed && !T[id]?.title));
  console.log(new Date().toTimeString().slice(0, 8), `round ${round}: waiting for ${left.join(' ') || '-'}`);
  if (!left.length) break;
  await sleep(45000);
}
