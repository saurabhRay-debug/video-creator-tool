// node scripts/flow/fetch_caption.mjs <outDir> "<caption start>=<name>" ...
// Fast download of Flow tiles by their grid caption (Flow's own short title), the 720p original file
// fetched with the browser's cookies. Scrolls the virtual grid, so it works for any position. Skips files on disk.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...specs] = process.argv.slice(2); const out = path.resolve(outArg);
const want = specs.map((s) => s.split('=')).filter(([, n]) => !fs.existsSync(path.join(out, `${n}.mp4`)));
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
await page.mouse.move(1100, 600); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(40); } await sleep(600);
const done = new Set();
for (let pass = 0; pass < 40 && done.size < want.length; pass++) {
  const tiles = await page.$$('flow-grid-tile-container');
  for (const t of tiles) {
    const cap = (await t.evaluate((e) => (e.innerText || '').replace(/play_circle|favorite|redo|more_vert/g, '').trim().replace(/\s+/g, ' '))).replace(/…$/, '');
    const w = want.find(([c, n]) => !done.has(n) && cap.startsWith(c.slice(0, 28)));
    if (!w) continue;
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(300);
    const b = await t.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = ''; for (let k = 0; k < 30 && !src; k++) { await sleep(250); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || ''); }
    if (!src) { console.log(`${w[1]}: no video yet`); continue; }
    const u = src.replace(/=[^=/]*$/, '') + '=m22';
    const r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } }); const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.length < 200000) { console.log(`${w[1]}: fetch ${r.status}`); continue; }
    fs.writeFileSync(path.join(out, `${w[1]}.mp4`), buf); done.add(w[1]); console.log(`saved ${w[1]} <- "${cap}"`);
    await page.mouse.move(10, 10); await sleep(200);
  }
  await page.mouse.move(1100, 600); await page.mouse.wheel({ deltaY: 600 }); await sleep(500);
}
console.log('missing:', want.filter(([, n]) => !done.has(n)).map(([, n]) => n).join(' ') || 'none');
browser.disconnect(); process.exit(0);
