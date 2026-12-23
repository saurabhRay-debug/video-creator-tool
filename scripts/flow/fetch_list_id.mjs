// node scripts/flow/fetch_list_id.mjs <outDir> <idPrefix>  — Flow LIST view (prompt text shown next to each tile, 2026-11):
// for every tile, finds the [ID] written at the start of its own prompt (closest row that holds exactly one id),
// hovers the tile to load its <video>, fetches the 720p original (=m22) with the browser cookies → <outDir>/<ID>.mp4.
// Fast (~5 s/clip). Skips ids already on disk. Tiles still generating have no video yet and are reported.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, pre = 'C4'] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent(); const reS = `\\[(${pre}[A-Z]*\\d+)\\]`;
await page.mouse.move(900, 600); for (let i = 0; i < 40; i++) { await page.mouse.wheel({ deltaY: -1200 }); await sleep(30); } await sleep(800);
const seen = new Set(), saved = [], pending = new Set();
let still = 0;
for (let pass = 0; pass < 200 && still < 6; pass++) {
  const tiles = await page.$$('flow-grid-tile-container'); let newOnes = 0;
  for (const t of tiles) {
    const id = await t.evaluate((e, reS) => { const re = new RegExp(reS, 'g'); let p = e; for (let i = 0; i < 8 && p; i++) { p = p.parentElement; if (!p) break; const m = (p.innerText || '').match(re); if (m && m.length === 1) return m[0].slice(1, -1); if (m && m.length > 1) return null; } return null; }, reS);
    if (!id || seen.has(id)) continue; seen.add(id); newOnes++;
    if (fs.existsSync(path.join(out, `${id}.mp4`)) || fs.existsSync(path.join(out, `${id}.jpg`))) continue;
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(250);
    const b = await t.boundingBox(); if (!b) continue; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = '', img = ''; for (let k = 0; k < 24 && !src; k++) { await sleep(250); [src, img] = await t.evaluate((e) => [e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || '', e.querySelector('img')?.src || '']); }
    const isImg = /\d*Q\d|I\d/.test(id.replace(pre, '')) && !src;
    const u0 = src || (isImg ? img : ''); if (!u0) { pending.add(id); console.log(`${id}: no media yet`); continue; }
    const u = u0.replace(/=[^=/]*$/, '') + (src ? '=m22' : '=s0');
    let r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } }); let buf = Buffer.from(await r.arrayBuffer());
    // second Google account (/u/N/) → the =m22 rewrite can 403; fall back to the tile's own src (2026-11-16)
    if (!r.ok || buf.length < 30000) { r = await fetch(u0, { headers: { cookie: ck(u0), 'user-agent': ua } }); buf = Buffer.from(await r.arrayBuffer()); }
    if (!r.ok || buf.length < 30000) { pending.add(id); console.log(`${id}: fetch ${r.status} ${buf.length}`); continue; }
    fs.writeFileSync(path.join(out, `${id}.${src ? 'mp4' : 'jpg'}`), buf); saved.push(id); console.log(`saved ${id} ${(buf.length / 1e6).toFixed(1)} MB`);
    await page.mouse.move(10, 10); await sleep(150);
  }
  still = newOnes ? 0 : still + 1;
  await page.mouse.move(900, 600); await page.mouse.wheel({ deltaY: 700 }); await sleep(450);
}
console.log('saved', saved.length, 'pending:', [...pending].join(' ') || 'none', 'seen', seen.size);
browser.disconnect(); process.exit(0);
