// node scripts/flow/_view_batch.mjs <shot.png> — top-bar gear → View mode → Batch (rows with prompts, needed by fast_rows.mjs). Clicks only, no keys.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const at = async (fn) => { const r = await page.evaluate(fn); if (r) await page.mouse.click(r.x, r.y); return r; };
const gear = await at(() => { const b = [...document.querySelectorAll('button')].filter((e) => e.offsetParent && /settings/i.test((e.getAttribute('aria-label') || '') + e.innerText) && e.getBoundingClientRect().y < 120); const e = b[0]; if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, t: e.innerText + '|' + e.getAttribute('aria-label') }; });
console.log('gear', gear); await sleep(1500);
const bt = await at(() => { const e = [...document.querySelectorAll('button,[role=radio],[role=menuitem],[role=option],li')].find((x) => x.offsetParent && /^\s*([a-z_]+\s*)?Batch\s*$/i.test(x.innerText)); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
console.log('batch', bt); await sleep(2000);
await page.screenshot({ path: process.argv[2] }); browser.disconnect();
