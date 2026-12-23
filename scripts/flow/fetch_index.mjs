// node scripts/flow/fetch_index.mjs <outDir> idx=name ...  — downloads grid tile #idx (0 = newest, reading order)
// through its detail page (Download media → 1080p Upscaled) as <outDir>/<name>.mp4.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...specs] = process.argv.slice(2);
const out = path.resolve(outArg), tmp = path.join(out, '_dl'); fs.mkdirSync(tmp, { recursive: true });
const { browser, page } = await flowPage();
const GRID = page.url().replace(/\/edit\/.*$/, '');
await (await browser.target().createCDPSession()).send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tmp });
const clickBox = async (el) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
for (const spec of specs) {
  const [idx, name] = spec.split('='); const n = +idx;
  await page.mouse.move(1100, 600); for (let i = 0; i < 20; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(50); } await sleep(700);
  let g = 0; while (n >= (await page.$$('flow-grid-tile-container')).length && g++ < 10) { await page.mouse.wheel({ deltaY: 450 }); await sleep(500); }
  const t = (await page.$$('flow-grid-tile-container'))[n];
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(400); await clickBox(t); for (let w = 0; w < 30 && !(await page.$('button[aria-label="Download media"]')); w++) await sleep(500);
  await sleep(3000); // the editor needs a moment before Download works
  const dm = await page.$('button[aria-label="Download media"]');
  if (dm) {
    // the quality menu can take a few seconds to appear; click again if it doesn't
    let q = null;
    for (let k = 0; k < 3 && !q; k++) {
      { const b = await dm.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await sleep(300); await page.mouse.down(); await sleep(80); await page.mouse.up(); } // hover first, then press
      for (let w = 0; w < 16 && !q; w++) { await sleep(500); q = (await page.evaluateHandle(() => [...document.querySelectorAll('[role=menuitem]')].find((e) => e.offsetParent && /1080p Upscaled/.test(e.innerText)))).asElement(); }
    }
    if (!q) console.log(`tile ${n}: no quality menu`);
    else {
    await clickBox(q);
    let got = null; for (let i = 0; i < 300 && !got; i++) { await sleep(1000); got = fs.readdirSync(tmp).find((f) => f.endsWith('.mp4')); }
    if (got) { fs.renameSync(path.join(tmp, got), path.join(out, `${name}.mp4`)); console.log(`saved ${name}.mp4 <- tile ${n} (${got})`); } else console.log(`timeout tile ${n}`);
    }
  } else console.log(`tile ${n}: no download`);
  await page.goto(GRID, { waitUntil: 'networkidle2' }); await human(1500, 2200);
}
fs.rmSync(tmp, { recursive: true, force: true });
browser.disconnect(); process.exit(0);
