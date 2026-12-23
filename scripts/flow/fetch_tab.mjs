// node scripts/flow/fetch_tab.mjs <outDir> "<caption start>=<name>" ... — for /u/N accounts: hover tile, read <video> src,
// open it in a new tab with the browser session and save the response body as <name>.mp4 (720p original).
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...pairs] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
for (const p of pairs) {
  const [cap, name] = p.split('=');
  const h = await page.evaluateHandle((c) => [...document.querySelectorAll('*')].filter((e) => e.offsetParent && ((e.innerText || '').includes(c) || (e.getAttribute('aria-label') || '').startsWith(c)) && e.querySelector('video,img')).sort((a, b) => a.innerText.length - b.innerText.length)[0], cap);
  const el = h.asElement(); if (!el) { console.log('no tile', cap); continue; }
  const b = await el.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 3); await sleep(2500);
  const src = await el.evaluate((e) => { const v = e.querySelector('video'); return v && (v.currentSrc || v.src); });
  if (!src) { console.log('no src', cap); continue; }
  const t = await browser.newPage(); let buf = null;
  t.on('response', async (r) => { try { if (/video|octet/.test(r.headers()['content-type'] || '') && r.status() === 200) buf = await r.buffer(); } catch {} });
  try { await t.goto(src, { waitUntil: 'networkidle2', timeout: 60000 }); } catch {}
  for (let i = 0; i < 20 && !buf; i++) await sleep(500);
  await t.close();
  if (!buf) { console.log('no body', cap); continue; }
  fs.writeFileSync(path.join(out, name + '.mp4'), buf); console.log('saved', name, (buf.length / 1e6).toFixed(1), 'MB');
}
browser.disconnect(); process.exit(0);
