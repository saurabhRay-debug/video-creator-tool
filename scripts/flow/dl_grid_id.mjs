// node scripts/flow/dl_grid_id.mjs <outDir> ID... — grid-view accounts: finds the tile whose caption/prompt contains [ID]
// (no clicks; hover only), fetches its video (=m22 720p, browser cookies) → <outDir>/<ID>.mp4. Fast, no detail pages.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...ids] = process.argv.slice(2); const out = path.resolve(outArg);
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
for (const id of ids) {
  const f = path.join(out, (id.includes('=') ? id.split('=')[1] : id) + '.mp4'); if (fs.existsSync(f)) continue;
  let done = false;
  const tiles = await page.$$('flow-grid-tile-container');
  for (const t of tiles) {
    if (/^#\d+=/.test(id)) { if (tiles.indexOf(t) !== +id.slice(1).split('=')[0]) continue; }   // "#0=NAME": newest tile → NAME.mp4
    const txt = await t.evaluate((e) => e.innerText + ' ' + [...e.querySelectorAll('[aria-label],[alt],[title]')].map((x) => x.getAttribute('aria-label') || x.getAttribute('alt') || x.getAttribute('title')).join(' '));
    if (!/^#\d+=/.test(id) && !txt.includes(`[${id}]`)) continue;
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(200);
    const b = await t.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = ''; for (let k = 0; k < 30 && !src; k++) { await sleep(150); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || ''); }
    if (!src) { console.log(id, 'no src yet'); break; }
    const base = src.replace(/=[^=/]*$/, '');
    for (const u of [base + '=m22', src]) {
      const r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } }); const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok && buf.length > 200000) { fs.writeFileSync(f, buf); console.log('saved', id, buf.length); done = true; break; }
    }
    break;
  }
  if (!done) console.log(id, 'not saved');
}
browser.disconnect(); process.exit(0);
