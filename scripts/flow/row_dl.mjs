// node scripts/flow/row_dl.mjs <outDir> <shot.png> ID... — BATCH view: for each [ID] row, click the row's download icon and pick
// the best offered quality (1080p Upscaled → 720p → Original). Clicks only (no keys). Waits for files, renames to <ID>.mp4.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, shot, ...IDS] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
const g2id = {}, done = {}; let cur = null;
cdp.on('Browser.downloadWillBegin', (e) => { g2id[e.guid] = { id: cur, name: e.suggestedFilename }; });
cdp.on('Browser.downloadProgress', (e) => { if (e.state === 'completed') done[e.guid] = true; });
const findRow = (id) => page.evaluate((id) => {
  const tag = `[${id}]`; const txt = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.innerText || '').trim().startsWith(tag));
  if (!txt) return null; let row = txt; let btn = null;
  // 2026-12-03 fix: climb only until the SMALLEST ancestor with download buttons; if it holds more than one, it already spans
  // the neighbour row → refuse (the old find() took the first = previous row's button and shifted every file by one ID).
  for (let k = 0; k < 8 && row && !btn; k++) { row = row.parentElement; const dls = row ? [...row.querySelectorAll('button')].filter((b) => /download/i.test((b.getAttribute('aria-label') || '') + b.innerText)) : [];
    if (dls.length > 1) return null; if (dls.length === 1) btn = dls[0]; }
  if (!btn) return null; btn.scrollIntoView({ block: 'center' }); const q = btn.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 };
}, id);
const scrollAll = (dy) => page.evaluate((dy) => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.scrollTop = dy < 0 ? 0 : e.scrollTop + dy; }), dy);
const pick = () => page.evaluate(() => { const items = [...document.querySelectorAll('button,[role=menuitem],li,div')].filter((e) => e.offsetParent && e.children.length <= 3);
  for (const re of [/1080p/i, /720p/i, /original/i]) { const e = items.find((x) => re.test(x.innerText || '') && (x.innerText || '').length < 40); if (e) { const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, t: e.innerText.replace(/\s+/g, ' ') }; } } return null; });
for (const id of IDS) {
  await scrollAll(-1); await sleep(800);
  let r = null; for (let i = 0; i < 30 && !r; i++) { r = await findRow(id); if (!r) { await scrollAll(700); await sleep(700); } }
  if (!r) { console.log('no row', id); continue; }
  await sleep(700); r = await findRow(id); cur = id; const n0 = Object.keys(g2id).length; await page.mouse.click(r.x, r.y); await sleep(3000);
  if (Object.keys(g2id).length > n0) { console.log(id, '→ direct download'); continue; }
  const m = await pick(); if (!m) { await page.screenshot({ path: shot }); console.log('no menu', id); await page.mouse.click(5, 5); continue; }
  cur = id; await page.mouse.click(m.x, m.y); console.log(id, '→', m.t); await sleep(2500);
}
for (let s = 0; s < 400; s += 5) { const g = Object.keys(g2id); if (!g.length || g.every((x) => done[x])) break; await sleep(5000); }
for (const [g, { id, name }] of Object.entries(g2id)) { const f = path.join(out, name); if (id && done[g] && fs.existsSync(f)) { fs.renameSync(f, path.join(out, `${id}.mp4`)); console.log('saved', id, name); } else console.log('?', id, name); }
browser.disconnect(); process.exit(0);
