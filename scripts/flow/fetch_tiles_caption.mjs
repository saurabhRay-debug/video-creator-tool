// node scripts/flow/fetch_tiles_caption.mjs <outDir> "<caption start>=<name>" ...  (2026-11-17)
// For every grid tile: read its caption from the tile's own text/labels, hover to load the <video>, fetch the 720p file with
// the browser cookies (=m22, then the tile's own src as fallback for /u/N accounts). Scrolls the grid. Skips files on disk.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...specs] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const want = specs.map((s) => { const i = s.lastIndexOf('='); return [s.slice(0, i).toLowerCase(), s.slice(i + 1)]; });
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent(); const done = new Set();
await page.mouse.move(900, 600); for (let i = 0; i < 30; i++) { await page.mouse.wheel({ deltaY: -1200 }); await sleep(30); } await sleep(600);
for (let pass = 0; pass < 40 && done.size < want.length; pass++) {
  const tiles = await page.$$('flow-grid-tile-container');
  for (const t of tiles) {
    const cap = (await t.evaluate((e) => { let p = e; for (let i = 0; i < 4 && p; i++, p = p.parentElement) { const s = (p.innerText || '') + ' ' + [...p.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' '); if (s.trim().length > 3) return s; } return ''; })).toLowerCase();
    const hit = want.find(([c, n]) => !done.has(n) && cap.includes(c)); if (!hit) continue; const name = hit[1];
    if (fs.existsSync(path.join(out, `${name}.mp4`))) { done.add(name); continue; }
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(250); const b = await t.boundingBox(); if (!b) continue;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); let src = '';
    for (let k = 0; k < 24 && !src; k++) { await sleep(250); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || ''); }
    if (!src) { console.log(name, 'no video'); continue; }
    const u = src.replace(/=[^=/]*$/, '') + '=m22'; let r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } }); let buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.length < 30000) { r = await fetch(src, { headers: { cookie: ck(src), 'user-agent': ua } }); buf = Buffer.from(await r.arrayBuffer()); }
    if (!r.ok || buf.length < 30000) { console.log(name, 'fetch', r.status); continue; }
    fs.writeFileSync(path.join(out, `${name}.mp4`), buf); done.add(name); console.log('saved', name, (buf.length / 1e6).toFixed(1), 'MB'); await page.mouse.move(10, 10); await sleep(150);
  }
  await page.mouse.move(900, 600); await page.mouse.wheel({ deltaY: 600 }); await sleep(450);
}
console.log('missing:', want.map(([, n]) => n).filter((n) => !done.has(n)).join(' ') || 'none'); browser.disconnect(); process.exit(0);
