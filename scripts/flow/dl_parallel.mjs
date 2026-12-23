// node scripts/flow/dl_parallel.mjs <outDir> ID... — FASTEST (2026-11-19): for each [ID]: Flow search → open its clip → read the
// caption heading → Download media → 1080p Upscaled, WITHOUT waiting. Google upscales all at once; then files are matched to
// IDs by caption (duplicate captions: in request order) and saved as <outDir>/<ID>.mp4. Skips IDs already on disk.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...ALL] = process.argv.slice(2); const out = path.resolve(outArg); const tmp = path.join(out, '_dl'); fs.mkdirSync(tmp, { recursive: true });
const IDS = ALL.filter((id) => !fs.existsSync(path.join(out, id + '.mp4')));
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tmp, eventsEnabled: true });
const home = page.url().replace(/\/edit\/.*$/, '');
const click = async (re) => { const r = await page.evaluate((re) => { const el = [...document.querySelectorAll('button,[role=menuitem]')].find((e) => e.offsetParent && new RegExp(re, 'i').test((e.getAttribute('aria-label') || '') + '|' + e.innerText.replace(/\s+/g, ' ').trim())); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, re); if (!r) return false; await page.mouse.click(r.x, r.y); return true; };
const asked = []; const before = new Set(fs.readdirSync(tmp));
for (const id of IDS) {
  if (page.url().includes('/edit/')) { await page.goto(home, { waitUntil: 'networkidle2' }); await sleep(1500); }
  const box = await page.$('input[aria-label="Search"]');
  const clear = async () => { await box.click(); await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta'); await page.keyboard.press('Backspace'); await sleep(200); };
  await clear(); await page.keyboard.type(id, { delay: 70 }); await sleep(400);
  if ((await box.evaluate((e) => e.value)) !== id) { await clear(); await page.keyboard.type(id, { delay: 140 }); await sleep(400); }
  if ((await box.evaluate((e) => e.value)) !== id) { console.log('search box typing failed', id); continue; }
  await page.keyboard.press('Enter'); await sleep(2800);
  const p = await page.evaluate((id) => { const v = [...document.querySelectorAll('video,img')].filter((e) => { if (!e.offsetParent || e.getBoundingClientRect().width < 100 || e.getBoundingClientRect().y < 80) return false; let x = e; for (let k = 0; k < 12 && x; k++) { x = x.parentElement; const m = (x?.innerText || '').match(/\[(?!E1L\d)[A-Z0-9-]+\]/g); if (m && m.length === 1) return m[0] === '[' + id + ']'; if (m && m.length > 1) return false; } return false; })[0]; if (!v) return null; const q = v.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, id);
  if (!p) { console.log('not ready / not found', id); continue; }
  await page.mouse.click(p.x, p.y); await sleep(2500);
  const cap = await page.evaluate(() => (document.querySelector('h1,h2,[role=heading]')?.innerText || '').trim());
  if (!(await click('^Download media'))) { console.log('no download button (still generating?)', id); continue; }
  await sleep(800); if (!(await click('1080p Upscaled$'))) { console.log('no 1080p option', id); await page.keyboard.press('Escape'); continue; }
  asked.push({ id, cap }); console.log('asked', id, '|', cap);
}
const norm = (t) => t.replace(/…$/, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
const left = [...asked];
for (let s = 0; s < 900 && left.length; s += 5) {
  for (const f of fs.readdirSync(tmp).filter((x) => !before.has(x) && x.endsWith('_1080p.mp4'))) {
    const key = norm(f.replace(/_[0-9a-f]{8}_1080p\.mp4$/, ''));
    const i = left.findIndex((a) => { const c = norm(a.cap); return c && (c === key || c.startsWith(key) || key.startsWith(c)); });
    if (i >= 0) { const { id } = left.splice(i, 1)[0]; fs.renameSync(path.join(tmp, f), path.join(out, id + '.mp4')); console.log('saved', id, s + 's'); }
  }
  await sleep(5000);
}
if (left.length) console.log('NOT MATCHED (check _dl by eye):', left.map((a) => a.id + '=' + a.cap).join('; '));
{ const b = await page.$('input[aria-label="Search"]'); if (b) { await b.click(); await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta'); await page.keyboard.press('Backspace'); } }
if (page.url().includes('/edit/')) await page.goto(home);
browser.disconnect(); process.exit(0);
