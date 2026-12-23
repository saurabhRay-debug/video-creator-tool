// node scripts/flow/fast_rows.mjs <outDir> <ID prefix> — BATCH view (2026-11-19, fastest + named): for every finished row whose prompt
// starts with [ID], clicks the row's download icon → "1080p Upscaled" without waiting (Google upscales all in parallel),
// remembers ID ↔ tile caption, then waits for the files and renames <Caption>_<hash>_1080p.mp4 → <ID>.mp4. Skips IDs on disk.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, pre] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const before = new Set(fs.readdirSync(out));
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
await page.keyboard.press('Escape');
await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0) e.scrollTop = 0; })); await sleep(800);
const asked = {}; const re = `\\[(${pre}[A-Z0-9]*)\\]`;
for (let pass = 0; pass < 80; pass++) {
  const rows = await page.evaluate((re) => {
    const R = []; const seen = new Set();
    for (const b of document.querySelectorAll('button')) {
      if (!b.offsetParent || !/download/i.test((b.getAttribute('aria-label') || '') + b.innerText)) continue;
      let e = b; let id = null, cap = null;
      for (let k = 0; k < 8 && e; k++) { const t = e.innerText || ''; const m = [...t.matchAll(new RegExp(re, 'g'))].map((x) => x[1]); if (m.length && new Set(m).size === 1) { id = m[0]; const c = t.match(/play_circle\s*\n?\s*([^\n]+)/); cap = c ? c[1].trim() : null; } if (id && cap) break; e = e.parentElement; }
      if (!id || seen.has(id)) continue; seen.add(id);
      const q = b.getBoundingClientRect(); if (q.y < 60 || q.y > innerHeight - 60) continue;
      R.push({ id, cap, x: q.x + q.width / 2, y: q.y + q.height / 2 });
    }
    return R;
  }, re);
  for (const r of rows) {
    if (asked[r.id] || !r.cap || fs.existsSync(path.join(out, r.id + '.mp4'))) continue;
    await page.mouse.click(r.x, r.y); await sleep(900);
    const opt = await page.evaluate(() => { const el = [...document.querySelectorAll('button,[role=menuitem]')].find((e) => e.offsetParent && /1080p Upscaled/.test(e.innerText)); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
    if (!opt) { console.log('no menu', r.id); await page.keyboard.press('Escape'); continue; }
    await page.mouse.click(opt.x, opt.y); await sleep(700); asked[r.id] = r.cap; console.log('1080p requested', r.id, '|', r.cap);
  }
  const more = await page.evaluate(() => { const s = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 50 && e.clientHeight > 400 && e.getBoundingClientRect().x < 1000).sort((a, b) => b.clientHeight - a.clientHeight)[0]; if (!s) return false; const before = s.scrollTop; s.scrollTop += s.clientHeight * 0.7; return s.scrollTop > before; });
  await sleep(700); if (!more) break;
}
const N = Object.keys(asked).length; console.log('requested', N);
const norm = (t) => t.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
for (let s = 0; s < 900; s += 5) {
  const f = fs.readdirSync(out).filter((x) => !before.has(x));
  const done = f.filter((x) => x.endsWith('_1080p.mp4')), part = f.filter((x) => x.endsWith('.crdownload'));
  if (s % 30 === 0) console.log(`${s}s: ${done.length}/${N} done, ${part.length} downloading`);
  for (const d of done) { const key = d.replace(/_[0-9a-f]{8}_1080p\.mp4$/, '').toLowerCase(); const hit = Object.entries(asked).filter(([, c]) => { const n = norm(c); return n === key || n.startsWith(key) || key.startsWith(n); }); if (hit.length === 1 && !fs.existsSync(path.join(out, hit[0][0] + '.mp4'))) { fs.renameSync(path.join(out, d), path.join(out, hit[0][0] + '.mp4')); console.log('saved', hit[0][0]); } }
  const left = Object.keys(asked).filter((id) => !fs.existsSync(path.join(out, id + '.mp4')));
  if (!left.length) { console.log('ALL DONE'); break; }
  if (!part.length && s > 120 && done.length && fs.readdirSync(out).filter((x) => x.endsWith('_1080p.mp4')).length) { /* leftovers with duplicate captions */ }
}
const rest = fs.readdirSync(out).filter((x) => x.endsWith('_1080p.mp4')); if (rest.length) console.log('UNNAMED (duplicate caption, check by eye):', rest.join(', '));
browser.disconnect(); process.exit(0);
