// node scripts/flow/grab_rows_id.mjs <clipsDir> — Batch view (tile left, "[ID] prompt…" right on the same row): saves every finished
// video tile as <clipsDir>/<ID>.mp4, the ID read from the prompt text on the tile's row (same y). Works for silent clips too (no transcript
// needed). Hover → <video src> → Node fetch with the browser cookies. No clicks, no keys. Existing files are skipped. (owner 2026-12-03)
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const ck = (await page.cookies('https://flow.google.com')).map((c) => `${c.name}=${c.value}`).join('; '); const ua = await browser.userAgent();
const done = new Set(); let n = 0;
await page.mouse.move(700, 500); for (let i = 0; i < 30; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(30); } await sleep(600);
for (let pass = 0; pass < 40; pass++) {
  const tiles = await page.$$('flow-grid-tile-container'); let added = 0;
  for (const el of tiles) {
    const info = await el.evaluate((e) => {
      const r = e.getBoundingClientRect(); const busy = /\d+%/.test(e.innerText); const vid = /play_circle/.test(e.innerText);
      const cand = [...document.querySelectorAll('div,span,p')].filter((x) => x.children.length === 0 && /^\[[A-Z0-9]+\]/.test((x.innerText || '').trim()));
      const m = cand.map((x) => ({ id: x.innerText.trim().match(/^\[([A-Z0-9]+)\]/)[1], d: Math.abs(x.getBoundingClientRect().top - r.top) })).sort((a, b) => a.d - b.d)[0];
      return { busy, vid, id: m && m.d < 120 ? m.id : null };
    });
    if (!info.vid || info.busy || !info.id || done.has(info.id)) continue;
    done.add(info.id);
    if (fs.existsSync(`${out}/${info.id}.mp4`)) continue;
    await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(250);
    const b = await el.boundingBox(); if (!b) continue; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    let src = ''; for (let i = 0; i < 20 && !src; i++) { await sleep(250); src = await el.evaluate((e) => e.querySelector('video')?.getAttribute('src') || ''); }
    if (!src) { done.delete(info.id); continue; }
    const r = await fetch(new URL(src, 'https://flow.google.com').href, { headers: { cookie: ck, 'user-agent': ua }, redirect: 'follow' });
    if (!r.ok) { console.log('fail', info.id, r.status); done.delete(info.id); continue; }
    fs.writeFileSync(`${out}/${info.id}.mp4`, Buffer.from(await r.arrayBuffer())); n++; added++; console.log('saved', info.id);
  }
  await page.mouse.move(700, 500); await page.mouse.wheel({ deltaY: 500 }); await sleep(500);
  if (!added && pass > 6) { const atEnd = await page.evaluate(() => { const v = document.querySelector('cdk-virtual-scroll-viewport'); return !v || v.scrollTop + v.clientHeight >= v.scrollHeight - 5; }); if (atEnd) break; }
}
console.log('total new', n, '· seen', [...done].sort().join(' ')); browser.disconnect();
