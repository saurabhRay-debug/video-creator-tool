// node scripts/flow/fetch_rows_id.mjs <outDir> ID... — BATCH view: finds the row whose prompt starts with [ID], scrolls it in, hovers
// its video, reads <video> src and fetches it INSIDE the browser (works on /u/N). Saves <outDir>/<ID>_720.mp4 (720p original).
// Mouse moves + scroll only; no clicks on tiles, no keys (owner rule).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...IDS] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
for (const id of IDS) {
  const f = path.join(out, `${id}_720.mp4`); if (fs.existsSync(f)) { console.log('have', id); continue; }
  let src = null;
  for (let tries = 0; tries < 40 && !src; tries++) {
    const r = await page.evaluate((id) => {
      const tag = `[${id}]`; const txt = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.innerText || '').trim().startsWith(tag));
      if (!txt) return null; let row = txt; for (let k = 0; k < 10 && row && !row.querySelector('video'); k++) row = row.parentElement;
      const v = row && row.querySelector('video'); if (!v) return { scroll: 1 }; v.scrollIntoView({ block: 'center' }); const q = v.getBoundingClientRect();
      return { x: q.x + q.width / 2, y: q.y + q.height / 2, src: v.currentSrc || v.src || null };
    }, id);
    if (!r) { await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.scrollTop += 700; })); await sleep(900); continue; }
    if (r.scroll) { await sleep(800); continue; }
    await page.mouse.move(r.x, r.y); await sleep(1500);
    src = r.src || (await page.evaluate((id) => { const tag = `[${id}]`; const txt = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.innerText || '').trim().startsWith(tag)); let row = txt; for (let k = 0; k < 10 && row && !row.querySelector('video'); k++) row = row.parentElement; const v = row && row.querySelector('video'); return v && (v.currentSrc || v.src); }, id));
  }
  if (!src) { console.log('no video', id); continue; }
  const b64 = await page.evaluate(async (u) => { const r = await fetch(u, { credentials: 'include' }); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log('saved', id, (fs.statSync(f).size / 1e6).toFixed(1), 'MB');
}
browser.disconnect();
