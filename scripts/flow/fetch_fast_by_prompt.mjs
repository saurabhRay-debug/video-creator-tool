// node scripts/flow/fetch_fast_by_prompt.mjs <outDir> <map.json> — FAST (no upscale wait): opens each video tile, reads the
// prompt to find its id, then fetches the clip's own <video> file (720p original) with the browser cookies.
// The edit step upscales to 1080p (lanczos). Skips ids on disk. Survives Flow's page reloads (reconnects every tile).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, mapArg] = process.argv.slice(2);
const out = path.resolve(outArg), want = JSON.parse(fs.readFileSync(mapArg)); fs.mkdirSync(out, { recursive: true });
const todo = want.filter((w) => !fs.existsSync(path.join(out, `${w.id}.mp4`)));
const norm = (s) => s.replace(/\s+/g, ' ').toLowerCase();
let { browser, page } = await flowPage();
const projectUrl = page.url().replace(/\/edit\/.*$/, '');
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
const home = async () => { try { await page.goto(projectUrl, { waitUntil: 'networkidle2', timeout: 30000 }); } catch {} await sleep(1500); ({ browser, page } = await flowPage()); };
const seen = new Set();
await home();
for (let n = 0; n < 70 && todo.length; n++) {
  try {
    await page.mouse.move(700, 500); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(30); } await sleep(500);
    let t = null, key = null;
    for (let step = 0; step < 40 && !t; step++) {
      for (const el of await page.$$('flow-grid-tile-container')) { const x = await el.evaluate((e) => ({ v: !!e.querySelector('video') || /play_circle/.test(e.innerText), busy: /\d+%/.test(e.innerText), k: e.querySelector('video')?.getAttribute('src') || e.querySelector('img')?.getAttribute('src') || '' }));
        if (x.v && !x.busy && x.k && !seen.has(x.k)) { t = el; key = x.k; break; } }
      if (!t) { await page.mouse.wheel({ deltaY: 500 }); await sleep(350); } }
    if (!t) break; seen.add(key);
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(300); const b = await t.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(2500);
    const body = norm(await page.evaluate(() => document.body.innerText));
    const hit = todo.find((w) => body.includes(norm(w.match).slice(0, 55)));
    if (!hit) { await home(); continue; }
    let src = ''; for (let i = 0; i < 10 && !src; i++) { src = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => v.currentSrc || v.src).find((s) => s && !s.startsWith('blob:')) || ''); if (!src) await sleep(500); }
    if (!src) { console.log(hit.id, 'no video src'); await home(); continue; }
    const r = await fetch(src, { headers: { cookie: ck(src), 'user-agent': ua } }); const buf = Buffer.from(await r.arrayBuffer());
    if (r.ok && buf.length > 300000) { fs.writeFileSync(path.join(out, `${hit.id}.mp4`), buf); todo.splice(todo.indexOf(hit), 1); console.log('saved', hit.id, (buf.length / 1e6).toFixed(1), 'MB'); }
    else console.log(hit.id, 'fetch failed', r.status, buf.length);
    await home();
  } catch (e) { console.log('retry after error:', e.message.slice(0, 80)); await sleep(1500); ({ browser, page } = await flowPage()); }
}
if (todo.length) console.log('missing:', todo.map((w) => w.id).join(' '));
browser.disconnect(); process.exit(0);
