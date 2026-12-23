// node scripts/flow/fetch_images_detail.mjs <outDir> ID1 ID2 ...  — opens each IMAGE tile of the open project, reads the
// prompt on its detail page, and if the prompt carries one of the wanted ids ("[I01]", "[Q3]") saves the full image as
// <outDir>/<id>.jpg (fetched with the browser cookies). Works in grid view (no list view needed). Skips ids already on disk.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...ids] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const todo = new Set(ids.filter((id) => !fs.existsSync(path.join(out, `${id}.jpg`))));
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
const clickBox = async (el) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const toTop = async () => { await page.mouse.move(700, 500); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(50); } await sleep(700); };
const seen = new Set();
for (let n = 0; n < 60 && todo.size; n++) {
  await toTop(); let t = null, info = null;
  for (let step = 0; step < 40 && !t; step++) { // scroll down until an unseen image tile is on screen
    for (const el of await page.$$('flow-grid-tile-container')) { const x = await el.evaluate((e) => ({ txt: e.innerText.replace(/\s+/g, ' '), src: e.querySelector('img')?.currentSrc || '', video: !!e.querySelector('video') }));
      if (!x.video && !/play_circle|%/.test(x.txt) && x.src && !seen.has(x.src)) { t = el; info = x; break; } }
    if (!t) { await page.mouse.move(700, 500); await page.mouse.wheel({ deltaY: 500 }); await sleep(450); } }
  if (!t) break; seen.add(info.src);
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(400); await clickBox(t); await sleep(2500);
  const body = await page.evaluate(() => document.body.innerText);
  const hit = [...todo].find((id) => body.includes(`[${id}]`));
  if (hit) { const src = await page.evaluate(() => { const im = [...document.querySelectorAll('img')].filter((i) => i.offsetParent).sort((a, b) => b.naturalWidth * b.naturalHeight - a.naturalWidth * a.naturalHeight)[0]; return im?.currentSrc || ''; });
    const r = await fetch(src, { headers: { cookie: ck(src), 'user-agent': ua } }); const b = Buffer.from(await r.arrayBuffer());
    if (r.ok && b.length > 30000) { fs.writeFileSync(path.join(out, `${hit}.jpg`), b); todo.delete(hit); console.log('saved', hit, (b.length / 1e6).toFixed(2), 'MB'); } else console.log(hit, 'fetch failed', r.status); }
  else console.log('image tile without a wanted id:', info.txt.slice(0, 40));
  const bb = await page.$('button[aria-label="Back button to go to previous page"]'); if (bb) await clickBox(bb); else await page.goBack(); await human(1200, 1800);
}
if (todo.size) console.log('missing:', [...todo].join(' '));
browser.disconnect(); process.exit(0);
