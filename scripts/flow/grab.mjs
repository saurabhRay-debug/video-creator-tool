// node scripts/flow/grab.mjs <outDir>  — downloads every finished tile on the open Flow project page
// that is not in <outDir>/grabbed.json yet: videos as flow_NN.mp4, images as flow_NN.png.
// Tiles are FLOW-GRID-TILE-CONTAINER elements in a virtual scroller; a video tile only gets its
// <video> src on hover, so each one is hovered first. Files are fetched from Node with the browser's
// cookies (the asb URL redirects cross-origin, so an in-page fetch fails).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';

const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const logf = path.join(out, 'grabbed.json');
const log = fs.existsSync(logf) ? JSON.parse(fs.readFileSync(logf)) : [];
const { browser, page } = await flowPage();
const cdp = await page.createCDPSession();
const { cookies } = await cdp.send('Network.getAllCookies');
const cookieFor = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();

async function save(src, kind, caption) {
  const key = src.split('?')[0];
  if (log.some((l) => l.key === key)) return;
  const res = await fetch(src, { headers: { cookie: cookieFor(src), 'user-agent': ua, referer: 'https://flow.google.com/' } });
  if (!res.ok) { console.log('skip', res.status, caption); return; }
  const n = log.length + 1; const file = `flow_${String(n).padStart(2, '0')}.${kind}`;
  fs.writeFileSync(path.join(out, file), Buffer.from(await res.arrayBuffer()));
  log.push({ n, file, key, caption, at: new Date().toISOString() });
  fs.writeFileSync(logf, JSON.stringify(log, null, 1));
  console.log('saved', file, caption);
}

await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable')?.scrollTo(0, 0)); await sleep(800);
const seen = new Set();
for (let pass = 0; pass < 40; pass++) {
  const tiles = await page.$$('flow-grid-tile-container');
  let fresh = 0;
  for (const t of tiles) {
    const info = await t.evaluate((e) => ({
      caption: (e.innerText || '').replace(/\b(image|play_circle|videocam)\b/g, '').replace(/\s+/g, ' ').trim(),
      video: !!e.querySelector('flow-video-tile, video') || /play_circle/.test(e.innerText),
      img: e.querySelector('img')?.src || '',
      vsrc: e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || '',
      busy: /\d+%/.test(e.innerText),
    }));
    const id = info.caption;
    if (seen.has(id) || info.busy || !(info.img || info.vsrc)) continue;
    seen.add(id); fresh++;
    if (!info.video) { await save(info.img, 'png', info.caption); continue; }
    const b = await t.boundingBox(); if (!b) continue;
    let src = info.vsrc;
    if (!src) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    for (let k = 0; k < 20 && !src; k++) { await sleep(300); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || ''); }
    if (src) await save(src, 'mp4', info.caption); else console.log('no video src yet:', info.caption);
  }
  const top0 = await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable').scrollTop);
  await page.mouse.move(1100, 600); await page.mouse.wheel({ deltaY: 450 }); await sleep(500);
  const moved = (await page.evaluate(() => document.querySelector('.cdk-virtual-scrollable').scrollTop)) !== top0;
  await sleep(1000);
  if (!moved && !fresh) break;
}
browser.disconnect(); process.exit(0);
