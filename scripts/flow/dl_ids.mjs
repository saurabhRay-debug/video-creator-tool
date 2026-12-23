// node scripts/flow/dl_ids.mjs <outDir> ID1 ID2 ... — batch view: for each [ID], open its tile's detail page, Download media →
// 1080p Upscaled, go back; then waits and renames the new *_1080p.mp4 files in request order (each is checked by eye after).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...ids] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
const guidToId = {}; let cur = null;
cdp.on('Browser.downloadWillBegin', (e) => { guidToId[e.guid] = { id: cur, name: e.suggestedFilename }; });
const done = {}; cdp.on('Browser.downloadProgress', (e) => { if (e.state === 'completed') done[e.guid] = true; });
const home = page.url().replace(/\/edit\/.*$/, '');
const click = async (re) => { const r = await page.evaluate((re) => { const el = [...document.querySelectorAll('button,[role=menuitem]')].find((e) => e.offsetParent && new RegExp(re).test((e.getAttribute('aria-label') || '') + '|' + e.innerText.replace(/\s+/g, ' ').trim())); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, re); if (!r) return false; await page.mouse.click(r.x, r.y); return true; };
for (const id of ids) {
  if (page.url().includes('/edit/')) { await page.goto(home, { waitUntil: 'networkidle2' }); await sleep(2500); }
  let found = false;
  for (let i = 0; i < 40 && !found; i++) {
    found = await page.evaluate((id) => { for (const v of document.querySelectorAll('video,img')) { let e = v; for (let k = 0; k < 10 && e; k++) { e = e.parentElement; const t = e?.innerText || ''; const m = [...t.matchAll(/\[([A-Z0-9-]+)\]/g)]; if (m.length > 1) break; if (m.length === 1 && m[0][1] === id) { v.scrollIntoView({ block: 'center' }); window.__v = v; return true; } } } return false; }, id);
    if (!found) { await page.evaluate(() => { const s = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 50 && e.clientHeight > 400 && e.getBoundingClientRect().x < 600).sort((a, b) => b.clientHeight - a.clientHeight)[0]; if (s) s.scrollTop += 500; }); await sleep(400); }
  }
  if (!found) { console.log('not found', id); continue; }
  await sleep(800); const p = await page.evaluate(() => { const q = window.__v.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
  await page.mouse.click(p.x, p.y); await sleep(3500);
  if (!page.url().includes('/edit/')) { console.log('no detail page', id); continue; }
  cur = id; const ok = (await click('^Download media\\|')) && (await sleep(900), await click('1080p Upscaled$'));
  console.log(id, ok ? '1080p requested' : 'MENU NOT FOUND'); await sleep(1500);
}
for (let s = 0; s < 600; s += 5) { const g = Object.keys(guidToId); if (g.length && g.every((x) => done[x])) break; await sleep(5000); }
for (const [g, { id, name }] of Object.entries(guidToId)) { const f = path.join(out, name); if (id && fs.existsSync(f)) { console.log('got', name, '(asked during', id + ')'); } else console.log('?', id, name); }
await page.goto(home); browser.disconnect(); process.exit(0);
