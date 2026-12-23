// node scripts/flow/dl_rows.mjs <outDir> ID... — list-view accounts (u/4 style): finds the row whose prompt starts with "[ID]", clicks its
// row "download" button, picks 720p / Original, saves <outDir>/<ID>.mp4. Skips IDs whose file exists or whose row has no finished video.
import { flowPage, sleep } from './lib.mjs'; import fs from 'fs'; import path from 'path';
const [outArg, ...ids] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const cdp = await page.target().createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out }).catch(() => cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: out }));
const click = async (h) => { const el = h.asElement(); if (!el) return false; await el.scrollIntoView(); await sleep(400); const b = await el.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return true; };
for (const id of ids) {
  if (fs.existsSync(path.join(out, id + '.mp4'))) continue;
  const h = await page.evaluateHandle((id) => {
    const all = [...document.querySelectorAll('*')].filter((e) => (e.innerText || '').startsWith('[' + id + ']')); const rows = all.filter((e) => !all.some((o) => o !== e && e.contains(o)));
    for (const row of rows) { let p = row; for (let i = 0; i < 7 && p; i++) { const d = [...p.querySelectorAll('button')].find((b) => (b.innerText || '').trim() === 'download'); if (d) return d; p = p.parentElement; } }
    return null; }, id);
  const before = new Set(fs.readdirSync(out));
  if (!(await click(h))) { console.log('not ready', id); continue; }
  await sleep(1500);
  await click(await page.evaluateHandle(() => [...document.querySelectorAll('[role=menuitem],button,li')].find((e) => e.offsetParent && /720p|Original size/i.test(e.innerText))));
  let f = null; for (let i = 0; i < 40 && !f; i++) { await sleep(1000); f = fs.readdirSync(out).find((x) => !before.has(x) && x.endsWith('.mp4')); }
  if (f) { fs.renameSync(path.join(out, f), path.join(out, id + '.mp4')); console.log('saved', id, f); } else { console.log('no file', id); await page.keyboard.press('Escape'); }
}
browser.disconnect(); process.exit(0);
