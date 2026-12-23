// node scripts/flow/fast1080.mjs <outDir> <count>  — FAST 1080p (owner 2026-11-13): open the first clip's detail page first
// (click a tile). For <count> clips it clicks Download media → "1080p Upscaled" and at once goes to "Next media" without
// waiting, so Google upscales all clips in parallel; Chrome saves each file straight into <outDir> as it is ready.
// (uses the thumbnail strip of the detail page, not Next media). Then it waits until <count> finished .mp4 files are in <outDir> (max 10 min).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const out = path.resolve(process.argv[2]); const N = +process.argv[3]; fs.mkdirSync(out, { recursive: true });
const before = new Set(fs.readdirSync(out));
const { browser, page } = await flowPage();
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
const click = async (pred, arg) => { const r = await page.evaluate((pred, arg) => { const n = (e) => (e.getAttribute('aria-label') || '') + '|' + e.innerText.replace(/\s+/g, ' ').trim(); const el = [...document.querySelectorAll('button,[role=menuitem]')].find(e => e.offsetParent && new Function('t', 'a', pred)(n(e), arg)); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, pred, arg); if (!r) return false; await page.mouse.click(r.x, r.y); return true; };
const title = () => page.evaluate(() => document.title);
// the detail page has a strip of thumbnail buttons (aria-label = short caption) between "Previous media" and "Next media"
const thumbs = () => page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(e => e.offsetParent); const i0 = b.findIndex(e => e.getAttribute('aria-label') === 'Previous media'), i1 = b.findIndex(e => e.getAttribute('aria-label') === 'Next media'); return b.slice(i0 + 1, i1).map(e => { const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, t: e.getAttribute('aria-label') }; }); });
let T = await thumbs(); console.log('thumbs', T.length);
const IDS = [];  // 2026-11-19: read the [ID] from the detail page for each clip, rename files to <ID>.mp4 at the end
const pageId = () => page.evaluate(() => { const m = document.body.innerText.match(/\[([A-Z][A-Z0-9]{2,})\]/g); return m ? [...new Set(m)].map(x => x.slice(1, -1)) : []; });
for (let i = 0; i < Math.min(N, T.length); i++) {
  T = await thumbs(); const th = T[i]; await page.mouse.click(th.x, th.y); await sleep(1800);
  const ok1 = await click("return t.startsWith('Download media|')"); await sleep(900);
  const ok2 = ok1 && await click("return t.endsWith('1080p Upscaled')"); await sleep(1200);
  const ids = await pageId(); IDS.push({ caption: th.t, ids });
  console.log(i, th.t, ids.join('/'), ok1 && ok2 ? '1080p requested' : 'MENU NOT FOUND');
  if (!(await page.evaluate(() => !!document.querySelector('button[aria-label="Next media"]')))) { console.log('left the detail page, stop'); break; }
}
for (let s = 0; s < 600; s += 5) {
  const f = fs.readdirSync(out).filter((x) => !before.has(x));
  const done = f.filter((x) => x.endsWith('.mp4')), part = f.filter((x) => x.endsWith('.crdownload'));
  if (s % 30 === 0) console.log(`${s}s: ${done.length} done, ${part.length} downloading`);
  if (done.length >= N && !part.length) { console.log('ALL DONE', done.join(', ')); break; }
  await sleep(5000);
}
// rename <Caption_words>_<hash>_1080p.mp4 → <ID>.mp4 when the caption is unique and the page showed exactly one id
const norm = (t) => (t || '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
for (const f of fs.readdirSync(out).filter((x) => x.endsWith('_1080p.mp4') && !before.has(x))) {
  const key = f.replace(/_[0-9a-f]{8}_1080p\.mp4$/, '').toLowerCase();
  const hit = IDS.filter((r) => norm(r.caption) === key || norm(r.caption).startsWith(key) || key.startsWith(norm(r.caption)));
  if (hit.length === 1 && hit[0].ids.length === 1 && !fs.existsSync(path.join(out, hit[0].ids[0] + '.mp4'))) { fs.renameSync(path.join(out, f), path.join(out, hit[0].ids[0] + '.mp4')); console.log('renamed', f, '→', hit[0].ids[0]); }
  else console.log('KEEP NAME (check by eye)', f, JSON.stringify(hit.map((h) => h.ids)));
}
fs.writeFileSync(path.join(out, '_ids.json'), JSON.stringify(IDS, null, 1));
browser.disconnect(); process.exit(0);
