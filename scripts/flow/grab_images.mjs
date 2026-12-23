// node scripts/flow/grab_images.mjs <outDir> [prefix=G] — saves every finished IMAGE tile whose prompt carries an id like
// "[G07]" as <outDir>/G07.jpg. The id is read from the tile's own row text (list view shows the prompt beside each tile),
// the file is fetched from Node with the browser's cookies. Existing files are skipped; the newest tile per id wins.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const out = path.resolve(process.argv[2]), P = process.argv[3] || 'G'; fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent(); const got = new Set();
await page.mouse.move(600, 400); for (let i = 0; i < 40; i++) { await page.mouse.wheel({ deltaY: -1500 }); await sleep(30); } await sleep(800);
for (let pass = 0; pass < 60; pass++) {
  const items = await page.evaluate((P) => [...document.querySelectorAll('flow-grid-tile-container')].map((t) => {
    const img = t.querySelector('img'); let e = t, id = null;
    for (let k = 0; k < 6 && e && !id; k++) { const m = (e.innerText || '').match(new RegExp('\\[(' + P + '\\d\\d)\\]')); if (m) id = m[1]; e = e.parentElement; }
    return { id, src: img?.currentSrc || '', busy: /\d+%/.test(t.innerText), video: !!t.querySelector('video') || /play_circle/.test(t.innerText) };
  }), P);
  for (const it of items) {
    if (!it.id || it.busy || it.video || !it.src || got.has(it.id)) continue;
    const f = path.join(out, `${it.id}.jpg`); got.add(it.id); if (fs.existsSync(f) && fs.statSync(f).size > 50000 && !process.argv.includes('--force')) continue;
    const r = await fetch(it.src, { headers: { cookie: ck(it.src), 'user-agent': ua } }); const b = Buffer.from(await r.arrayBuffer());
    if (r.ok && b.length > 30000) { fs.writeFileSync(f, b); console.log('saved', it.id, (b.length / 1e6).toFixed(2), 'MB'); } else got.delete(it.id);
  }
  await page.mouse.move(600, 400); await page.mouse.wheel({ deltaY: 600 }); await sleep(450);
}
console.log('done', got.size); browser.disconnect(); process.exit(0);
