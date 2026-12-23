// node scripts/flow/watch.mjs <outDir> <count> [minutes] — auto-downloader for a dedicated Flow project.
// Every ~20 s it scans the whole grid, and every tile that has a finished video and is not saved yet is fetched
// straight away (720p original, browser cookies) as <outDir>/_in/<nn>_<caption-slug>.mp4, keyed by the video URL so
// nothing is fetched twice. Stops when <count> clips are saved or after [minutes] (default 25). index.json maps
// file → caption, so clips can be renamed to shot ids by their caption.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, countArg, minArg] = process.argv.slice(2);
const out = path.resolve(outArg, '_in'); fs.mkdirSync(out, { recursive: true });
const idxFile = path.join(out, 'index.json');
const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile)) : {};
const want = +countArg || 99, until = Date.now() + (+minArg || 25) * 60000;
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const ua = await browser.userAgent();
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const keyOf = (u) => u.replace(/=[^=/]*$/, '');
while (Object.keys(idx).length < want && Date.now() < until) {
  await page.mouse.move(1100, 600); for (let i = 0; i < 25; i++) { await page.mouse.wheel({ deltaY: -900 }); await sleep(30); } await sleep(500);
  for (let pass = 0; pass < 8; pass++) {
    for (const t of await page.$$('flow-grid-tile-container')) {
      const cap = (await t.evaluate((e) => (e.innerText || '').replace(/play_circle|favorite|redo|more_vert/g, '').trim().replace(/\s+/g, ' '))).replace(/…$/, '');
      if (/%|failed|error/i.test(cap)) continue;
      await t.evaluate((e) => e.scrollIntoView({ block: 'center' })); const b = await t.boundingBox(); if (!b) continue;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      let src = ''; for (let k = 0; k < 12 && !src; k++) { await sleep(200); src = await t.evaluate((e) => e.querySelector('video')?.currentSrc || e.querySelector('video')?.src || ''); }
      if (!src || Object.values(idx).some((v) => v.key === keyOf(src))) continue;
      const u = keyOf(src) + '=m22';
      try {
        const r = await fetch(u, { headers: { cookie: ck(u), 'user-agent': ua } }); const buf = Buffer.from(await r.arrayBuffer());
        if (!r.ok || buf.length < 200000) continue;
        const name = `${String(Object.keys(idx).length + 1).padStart(2, '0')}_${slug(cap)}.mp4`;
        fs.writeFileSync(path.join(out, name), buf); idx[name] = { cap, key: keyOf(src) }; fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
        console.log(new Date().toISOString().slice(11, 19), 'saved', name, '<-', cap);
      } catch (e) { console.log('fetch error', String(e).slice(0, 80)); }
    }
    await page.mouse.move(1100, 600); await page.mouse.wheel({ deltaY: 700 }); await sleep(400);
  }
  await page.mouse.move(10, 10); await sleep(15000);
}
console.log('WATCH DONE', Object.keys(idx).length, 'saved');
browser.disconnect(); process.exit(0);
