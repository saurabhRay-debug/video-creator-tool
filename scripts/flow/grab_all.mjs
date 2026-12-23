// node scripts/flow/grab_all.mjs <outDir> — saves EVERY finished video tile of the open project as <outDir>/t<NN>.mp4
// (720p original via the tile's src + browser cookies, fast) and writes index.json [{file, caption}].
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const out = path.resolve(process.argv[2]); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
const idxF = path.join(out, 'index.json'); const idx = fs.existsSync(idxF) ? JSON.parse(fs.readFileSync(idxF)) : [];
const have = new Set(idx.map((x) => x.src)); let pending = 0;
await page.mouse.move(600, 400); for (let i = 0; i < 30; i++) { await page.mouse.wheel({ deltaY: -1500 }); await sleep(30); } await sleep(600);
for (let pass = 0; pass < 40; pass++) {
  const tiles = await page.$$('flow-grid-tile-container');
  for (const t of tiles) {
    const txt = (await t.evaluate((e) => e.innerText)).replace(/\s+/g, ' ');
    if (/\d+%/.test(txt)) { pending++; continue; } if (!/play_circle/.test(txt)) continue;
    const cap = txt.replace(/play_circle|favorite|more_vert|keyboard_return|redo/g, '').trim();
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(150);
    const b = await t.boundingBox(); if (!b) continue; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = ''; for (let k = 0; k < 20 && !src; k++) { await sleep(150); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || ''); }
    if (!src) continue; const base = src.replace(/=[^=/]*$/, ''); if (have.has(base)) continue;
    const r = await fetch(base + '=m22', { headers: { cookie: ck(base), 'user-agent': ua } }); const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.length < 200000) continue;
    const file = `t${String(idx.length).padStart(2, '0')}.mp4`; fs.writeFileSync(path.join(out, file), buf);
    idx.push({ file, caption: cap, src: base }); have.add(base); fs.writeFileSync(idxF, JSON.stringify(idx, null, 1)); console.log(file, cap);
  }
  const before = (await page.$$('flow-grid-tile-container')).length; await page.mouse.move(600, 400); await page.mouse.wheel({ deltaY: 700 }); await sleep(500);
  if (pass > 3 && (await page.evaluate(() => innerHeight + scrollY >= document.body.scrollHeight - 5))) {}
}
console.log('saved', idx.length, 'pending seen', pending);
browser.disconnect(); process.exit(0);
