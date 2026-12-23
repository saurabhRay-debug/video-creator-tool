// node scripts/flow/fetch_videos_detail.mjs <outDir> <map.json> — for the new Flow "edit" page UI (2026-11).
// map.json: [{ id, match }] (match = start of the prompt). Walks every VIDEO tile of the open project (virtual grid safe),
// opens it, reads the prompt, and downloads the matching one as <outDir>/<id>.mp4 via Download → "1080p Upscaled".
// Skips ids already on disk. Goes back to the grid after each tile.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, mapArg] = process.argv.slice(2);
const out = path.resolve(outArg), want = JSON.parse(fs.readFileSync(mapArg)); fs.mkdirSync(out, { recursive: true });
const todo = want.filter((w) => !fs.existsSync(path.join(out, `${w.id}.mp4`)));
const { browser, page } = await flowPage();
const projectUrl = page.url().replace(/\/edit\/.*$/, '');
if (page.url() !== projectUrl) { await page.goto(projectUrl, { waitUntil: 'networkidle2' }); await sleep(3000); }
const cdp = await browser.target().createCDPSession(); const tmp = path.join(out, '_dl'); fs.mkdirSync(tmp, { recursive: true });
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tmp });
const clickBox = async (el) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const toTop = async () => { await page.mouse.move(700, 500); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(40); } await sleep(600); };
const seen = new Set(); const norm = (s) => s.replace(/\s+/g, ' ').toLowerCase();
for (let n = 0; n < 60 && todo.length; n++) {
  await toTop(); let t = null, key = null;
  for (let step = 0; step < 40 && !t; step++) {
    for (const el of await page.$$('flow-grid-tile-container')) { const x = await el.evaluate((e) => ({ v: !!e.querySelector('video') || /play_circle/.test(e.innerText), busy: /\d+%/.test(e.innerText), k: e.querySelector('video')?.getAttribute('src') || e.querySelector('img')?.getAttribute('src') || '' }));
      if (x.v && !x.busy && x.k && !seen.has(x.k)) { t = el; key = x.k; break; } }
    if (!t) { await page.mouse.move(700, 500); await page.mouse.wheel({ deltaY: 500 }); await sleep(400); } }
  if (!t) break; seen.add(key);
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(400); await clickBox(t); await sleep(3000);
  const body = norm(await page.evaluate(() => document.body.innerText));
  const hit = todo.find((w) => body.includes(norm(w.match).slice(0, 55)));
  if (!hit) { console.log(`tile ${n}: no wanted prompt`); await page.goto(projectUrl, { waitUntil: 'networkidle2' }); await sleep(2500); continue; }
  const dl = (await page.evaluateHandle(() => [...document.querySelectorAll('button')].find((e) => e.offsetParent && /download/i.test((e.getAttribute('aria-label') || '') + (e.innerText || ''))))).asElement();
  if (!dl) { console.log(hit.id, 'no download button'); await page.goto(projectUrl, { waitUntil: 'networkidle2' }); await sleep(2500); continue; }
  await clickBox(dl); await sleep(1200);
  const it = (await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=menuitem],li,div')].filter((e) => e.offsetParent && /^(720p|Original)/i.test((e.innerText || '').trim())).sort((a, b) => a.innerText.length - b.innerText.length)[0])).asElement();
  if (!it) { console.log(hit.id, 'no 720p item'); await page.keyboard.press('Escape'); continue; }
  await clickBox(it);
  let got = null; for (let i = 0; i < 300 && !got; i++) { await sleep(1000); got = fs.readdirSync(tmp).find((f) => f.endsWith('.mp4')); }
  if (got) { await sleep(800); fs.renameSync(path.join(tmp, got), path.join(out, `${hit.id}.mp4`)); todo.splice(todo.indexOf(hit), 1); console.log(`saved ${hit.id}.mp4`); } else console.log(hit.id, 'download timeout');
  await page.goto(projectUrl, { waitUntil: 'networkidle2' }); await human(2000, 2800);
}
if (todo.length) console.log('missing:', todo.map((w) => w.id).join(' '));
fs.rmSync(tmp, { recursive: true, force: true }); browser.disconnect(); process.exit(0);
