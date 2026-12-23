// node scripts/flow/grab_tiles_raw.mjs <outDir> — saves EVERY finished video tile of the open project as <outDir>/raw_NN.mp4
// (hover → <video src> → fetched inside the page with its cookies). No clicks, no keys. Identify clips afterwards by transcript.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const seen = new Set(); let n = 0;
await page.mouse.move(700, 500); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(30); } await sleep(500);
for (let pass = 0; pass < 30; pass++) {
  const tiles = await page.$$('flow-grid-tile-container'); let added = 0;
  for (const el of tiles) {
    const info = await el.evaluate((e) => ({ v: /play_circle/.test(e.innerText), busy: /\d+%/.test(e.innerText), k: e.querySelector('img')?.getAttribute('src') || e.querySelector('video')?.getAttribute('src') || '' }));
    if (!info.v || info.busy) continue;
    await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(250);
    const b = await el.boundingBox(); if (!b) continue; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = ''; for (let i = 0; i < 20 && !src; i++) { await sleep(250); src = await el.evaluate((e) => e.querySelector('video')?.getAttribute('src') || ''); }
    if (!src || seen.has(src)) continue; seen.add(src);
    const ck = (await page.cookies('https://flow.google.com')).map((c) => `${c.name}=${c.value}`).join('; ');
    const r = await fetch(new URL(src, 'https://flow.google.com').href, { headers: { cookie: ck, 'user-agent': await browser.userAgent() }, redirect: 'follow' });
    if (!r.ok) { console.log('fail', r.status); continue; }
    const buf = Buffer.from(await r.arrayBuffer()); const b64 = { length: buf.length / 0.75 };
    const f = `${out}/raw_${String(n++).padStart(2, '0')}.mp4`; fs.writeFileSync(f, buf); added++;
    console.log('saved', f, (b64.length * 0.75 / 1e6).toFixed(1), 'MB');
  }
  if (!added) { await page.mouse.move(700, 500); await page.mouse.wheel({ deltaY: 600 }); await sleep(500); if (pass > 3 && !added) break; }
}
console.log('total', n); browser.disconnect();
