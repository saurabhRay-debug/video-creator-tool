// node scripts/flow/fetch_by_prompt.mjs <outDir> <map.json> [maxTiles]
// map.json: [{ id, match }] — `match` is a piece of the prompt text (e.g. the Hindi line). Opens the newest tiles one
// by one, reads the prompt on each detail page, and downloads the first tile whose prompt contains `match` as
// <outDir>/<id>.mp4 (1080p Upscaled). Tiles whose generation failed are reported. Skips ids already on disk.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, mapArg, maxArg] = process.argv.slice(2);
const out = path.resolve(outArg), want = JSON.parse(fs.readFileSync(mapArg)), MAX = +(maxArg || 20);
const todo = want.filter((w) => !fs.existsSync(path.join(out, `${w.id}.mp4`)));
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
const tmp = path.join(out, '_dl'); fs.mkdirSync(tmp, { recursive: true });
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tmp });
const clickBox = async (el) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const toTop = async () => { await page.mouse.move(1100, 600); for (let i = 0; i < 20; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(60); } await sleep(700); };

for (let n = 0; n < MAX && todo.length; n++) {
  await toTop();
  // tiles render in reading order; for n beyond the first screen, wheel down
  let idx = n, guard = 0;
  while (idx >= (await page.$$('flow-grid-tile-container')).length && guard++ < 10) { await page.mouse.wheel({ deltaY: 450 }); await sleep(500); }
  const list = await page.$$('flow-grid-tile-container');
  const t = list[Math.min(idx, list.length - 1)];
  const txt = (await t.evaluate((e) => e.innerText)).replace(/\s+/g, ' ');
  if (/%/.test(txt)) { console.log(`tile ${n}: still generating`); continue; }
  if (/image/.test(txt) && !/play_circle/.test(txt)) continue; // an image tile
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(400);
  await clickBox(t); await sleep(2500);
  const body = await page.evaluate(() => document.body.innerText);
  const hit = todo.find((w) => body.includes(w.match));
  const back = async () => { const bb = await page.$('button[aria-label="Back button to go to previous page"]'); if (bb) await clickBox(bb); await human(1200, 1800); };
  if (!hit) { console.log(`tile ${n}: no wanted prompt (${txt.slice(0, 50)})`); await back(); continue; }
  const dm = await page.$('button[aria-label="Download media"]');
  if (!dm) { console.log(`tile ${n}: ${hit.id} has no download (failed?)`); await back(); continue; }
  await clickBox(dm); await sleep(1200);
  const q = (await page.evaluateHandle(() => [...document.querySelectorAll('[role=menuitem]')].find((e) => e.offsetParent && /1080p Upscaled/.test(e.innerText)))).asElement();
  await clickBox(q);
  let got = null; for (let i = 0; i < 300 && !got; i++) { await sleep(1000); got = fs.readdirSync(tmp).find((f) => f.endsWith('.mp4')); }
  if (got) { fs.renameSync(path.join(tmp, got), path.join(out, `${hit.id}.mp4`)); todo.splice(todo.indexOf(hit), 1); console.log(`saved ${hit.id}.mp4 <- tile ${n}`); }
  else console.log(`tile ${n}: download timeout`);
  await back();
}
if (todo.length) console.log('missing:', todo.map((w) => w.id).join(' '));
fs.rmSync(tmp, { recursive: true, force: true });
browser.disconnect(); process.exit(0);
