// node scripts/flow/download.mjs <outDir> "<tile caption start>=<file name>" ...  [--q "1080p Upscaled"]
// Saves Flow videos through each tile's detail page (Download media → quality), which gives the real
// file instead of the grid preview. Chrome's download folder is pointed at <outDir> for the run.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs'; import path from 'path';

const args = process.argv.slice(2);
const qi = args.indexOf('--q'); const QUALITY = qi >= 0 ? args.splice(qi, 2)[1] : '1080p Upscaled';
const out = path.resolve(args.shift()); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
const clickBox = async (el, dx = 0.5) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width * dx, b.y + b.height / 2); };

// "caption#2" picks the 2nd tile with that caption (newest first)
async function findTile(spec) {
  const [cap, nth = '1'] = spec.split('#'); let hit = 0; const seen = new Set();
  await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable')?.scrollTo(0, 0)); await sleep(700);
  for (let pass = 0; pass < 30; pass++) {
    for (const t of await page.$$('flow-grid-tile-container')) {
      const txt = (await t.evaluate((e) => e.innerText)).replace(/\b(image|play_circle)\b/g, '').replace(/\s+/g, ' ').trim();
      const key = await t.evaluate((e) => e.querySelector('img')?.src || e.innerText);
      if ((txt.startsWith(cap) || txt.includes(cap)) && !seen.has(key)) { seen.add(key); if (++hit === +nth) return t; }
    }
    // real wheel events: the virtual grid only renders new tiles on user scrolling
    const top0 = await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable').scrollTop);
    await page.mouse.move(1100, 600); await page.mouse.wheel({ deltaY: 450 }); await sleep(500);
    const moved = (await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable').scrollTop)) !== top0;
    await sleep(700); if (!moved) break;
  }
  return null;
}

for (const spec of args) {
  const [cap, name] = spec.split('=');
  const t = await findTile(cap);
  if (!t) { console.log('not found:', cap); continue; }
  // open the tile's detail page and download there: the grid tile menu sometimes acted on a neighbour tile
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(500);
  await clickBox(t); for (let w = 0; w < 30 && !(await page.$('button[aria-label="Download media"]')); w++) await sleep(500);
  await sleep(3000); // the editor needs a moment before Download works
  const dm = await page.$('button[aria-label="Download media"]');
  if (!dm) { console.log('no detail view for', cap); continue; }
  const before = new Set(fs.readdirSync(out));
  let q = null;
  for (let k = 0; k < 3 && !q; k++) { { const b = await dm.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await sleep(300); await page.mouse.down(); await sleep(80); await page.mouse.up(); } // hover first, then press for (let w = 0; w < 16 && !q; w++) { await sleep(500); q = (await page.evaluateHandle((Q) => [...document.querySelectorAll('[role=menuitem]')].find((e) => e.offsetParent && e.innerText.replace(/\s+/g, ' ').includes(Q)), QUALITY)).asElement(); } }
  if (!q) { console.log('no quality item', QUALITY); await page.keyboard.press('Escape'); continue; }
  await clickBox(q);
  // upscaling runs on Flow's side first; wait for a finished new file (no .crdownload)
  let got = null;
  for (let i = 0; i < 300 && !got; i++) {
    await sleep(1000);
    const nf = fs.readdirSync(out).filter((f) => !before.has(f) && !f.endsWith('.crdownload') && /\.(mp4|mov|webm)$/i.test(f));
    if (nf.length) got = nf[0];
  }
  if (!got) { console.log('timeout:', cap); continue; }
  fs.renameSync(path.join(out, got), path.join(out, name));
  console.log('saved', name, '<-', cap);
  await page.goto(page.url().replace(/\/edit\/.*$/, ''), { waitUntil: 'networkidle2' }); await human(1500, 2200);
}
browser.disconnect(); process.exit(0);
