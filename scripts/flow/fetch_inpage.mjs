// node scripts/flow/fetch_inpage.mjs <outDir> "<caption start>=<name>" ... — hover each grid tile, read its <video> src and
// fetch it INSIDE the browser (works for /u/N accounts where Node cookie fetch returns a sign-in page). Saves <name>.mp4.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...pairs] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
for (const p of pairs) {
  const [cap, name] = p.split('=');
  const h = await page.evaluateHandle((c) => [...document.querySelectorAll('*')].filter((e) => e.offsetParent && (e.innerText || '').includes(c) && e.querySelector('video,img')).sort((a, b) => a.innerText.length - b.innerText.length)[0], cap);
  const el = h.asElement(); if (!el) { console.log('no tile', cap); continue; }
  const b = await el.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 3); await sleep(2500);
  const b64 = await el.evaluate(async (e) => { const v = e.querySelector('video'); const s = v && (v.currentSrc || v.src || v.querySelector('source')?.src); if (!s) return null; const r = await fetch(s, { credentials: 'include' }); const a = new Uint8Array(await r.arrayBuffer()); let t = ''; for (let i = 0; i < a.length; i += 32768) t += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(t); });
  if (!b64) { console.log('no video src', cap); continue; }
  fs.writeFileSync(path.join(out, name + '.mp4'), Buffer.from(b64, 'base64')); console.log('saved', name, (b64.length * 0.75 / 1e6).toFixed(1), 'MB');
}
browser.disconnect(); process.exit(0);
