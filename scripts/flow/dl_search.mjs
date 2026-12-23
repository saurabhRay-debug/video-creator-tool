// node scripts/flow/dl_search.mjs <outDir> ID... — FAST per-ID download (2026-11-19): types the [ID] into Flow's search box,
// opens the matching clip, Download media → 1080p Upscaled (falls back to 720p/Original), waits, saves <outDir>/<ID>.mp4.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...IDS] = process.argv.slice(2); const out = path.resolve(outArg); const tmp = path.join(out, '_dl'); fs.mkdirSync(tmp, { recursive: true });
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tmp, eventsEnabled: true });
const home = page.url().replace(/\/edit\/.*$/, '');
const click = async (re) => { const r = await page.evaluate((re) => { const el = [...document.querySelectorAll('button,[role=menuitem]')].find((e) => e.offsetParent && new RegExp(re, 'i').test((e.getAttribute('aria-label') || '') + '|' + e.innerText.replace(/\s+/g, ' ').trim())); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, t: el.innerText.replace(/\s+/g, ' ').trim() }; }, re); if (!r) return null; await page.mouse.click(r.x, r.y); return r.t || true; };
const want = {};
for (const id of IDS) {
  if (page.url().includes('/edit/')) { await page.goto(home, { waitUntil: 'networkidle2' }); await sleep(2000); }
  await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0) e.scrollTop = 0; }); }); await sleep(400);  // search box hides when the list is scrolled
  const box = await page.$('input[aria-label="Search"], input[placeholder="Search"]'); if (!box) { console.log('no search box'); break; }
  const clear = async () => { await box.evaluate((e) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ''); e.dispatchEvent(new Event('input', { bubbles: true })); }); await box.focus(); await sleep(200); };  // NEVER press Backspace/Delete in Flow: with tiles selected it moves them to the Bin (2026-11-19: 91 items)
  await clear(); await page.keyboard.type(id, { delay: 80 }); await sleep(600);
  if ((await box.evaluate((e) => e.value)) !== id) { await clear(); await page.keyboard.type(id, { delay: 140 }); await sleep(500); }
  if ((await box.evaluate((e) => e.value)) !== id) { console.log('typing failed', id); continue; }
  await page.keyboard.press('Enter'); await sleep(3000);
  const p = await page.evaluate((id) => { const v = [...document.querySelectorAll('video,img')].filter((e) => { if (!e.offsetParent || e.getBoundingClientRect().width < 100 || e.getBoundingClientRect().y < 80) return false; let x = e; for (let k = 0; k < 12 && x; k++) { x = x.parentElement; const t = x?.innerText || ''; const m = (t.match(/\[[A-Z0-9-]+\]/g) || []).filter((z) => !/^\[E\dL\d\]$/.test(z)).filter((z, i, a) => a.indexOf(z) === i); if (!m.length) continue; if (m && m.length === 1) return m[0] === '[' + id + ']'; if (m && m.length > 1) return false; } return false; })[0]; if (!v) return null; const q = v.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, id);
  if (!p) { console.log('no result', id, 'typed', await box.evaluate((e) => e.value)); continue; }
  await page.mouse.click(p.x, p.y); await sleep(3000);
  const body = await page.evaluate(() => document.body.innerText); if (!body.includes('[' + id + ']')) console.log('WARN detail page text has no', id);
  const before = new Set(fs.readdirSync(tmp));
  if (!(await click('^Download media'))) { console.log('no download button', id); continue; }
  await sleep(900); const got = process.env.Q720 ? ((await click('^(720p|Original)')) || (await click('720p'))) : ((await click('1080p Upscaled$')) || (await click('(720p|Original)'))); console.log(id, 'asked:', got);
  want[id] = before;
  // wait for this file before moving on (keeps the id ↔ file mapping exact)
  for (let s = 0; s < 180; s += 2) { const f = fs.readdirSync(tmp).filter((x) => !before.has(x)); const done = f.find((x) => x.endsWith('.mp4')); if (done && !f.some((x) => x.endsWith('.crdownload'))) { fs.renameSync(path.join(tmp, done), path.join(out, id + '.mp4')); console.log('saved', id, done, s + 's'); break; } await sleep(2000); }
}
{ const b = await page.$('input[aria-label="Search"]'); if (b) await b.evaluate((e) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ''); e.dispatchEvent(new Event('input', { bubbles: true })); }); }
browser.disconnect(); process.exit(0);
