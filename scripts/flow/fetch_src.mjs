// node scripts/flow/fetch_src.mjs <outDir> idx=name ...  — saves grid tile #idx (0 = newest) as <outDir>/<name>.mp4,
// the 720p original file (asb URL with =m22), fetched from Node with the browser's cookies. Fast and reliable;
// the edit upscales it (lanczos) to 1080p+.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...specs] = process.argv.slice(2); const out = path.resolve(outArg);
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
await page.mouse.move(1100, 600); for (let i = 0; i < 20; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(50); } await sleep(700);
for (const spec of specs) {
  const [idx, name] = spec.split('='); const n = +idx;
  let g = 0; while (n >= (await page.$$('flow-grid-tile-container')).length && g++ < 10) { await page.mouse.wheel({ deltaY: 450 }); await sleep(500); }
  const t = (await page.$$('flow-grid-tile-container'))[n];
  await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(400);
  const b = await t.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  let src = ''; for (let k = 0; k < 30 && !src; k++) { await sleep(300); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || ''); }
  if (!src) { console.log(`tile ${n}: no video`); continue; }
  const u = src.replace(/=[^=/]*$/, '') + '=m22';
  const r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } });
  const buf = Buffer.from(await r.arrayBuffer());
  if (!r.ok || buf.length < 200000) { console.log(`tile ${n}: fetch ${r.status} ${buf.length}`); continue; }
  fs.writeFileSync(path.join(out, `${name}.mp4`), buf); console.log(`saved ${name}.mp4 <- tile ${n} (${(buf.length / 1e6).toFixed(1)} MB)`);
  await page.mouse.move(10, 10); await sleep(300);
}
browser.disconnect(); process.exit(0);
