// node scripts/flow/_captions.mjs — prints "index: caption" for the grid tiles (top = newest).
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
await page.mouse.move(1100, 600); for (let i = 0; i < 20; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(40); } await sleep(600);
const seen = new Map();
for (let k = 0; k < 14; k++) {
  const tiles = await page.$$eval('flow-grid-tile-container', (els) => els.map((e) => (e.innerText || '').replace(/play_circle|favorite|redo|more_vert/g, '').trim().replace(/\s+/g, ' ').slice(0, 60)));
  const first = await page.$$eval('flow-grid-tile-container', (els) => els.map((e) => e.getBoundingClientRect().top));
  tiles.forEach((c, i) => { const key = Math.round(first[i] + k * 1000); });
  console.log(k, JSON.stringify(tiles));
  await page.mouse.wheel({ deltaY: 700 }); await sleep(500);
}
browser.disconnect();
