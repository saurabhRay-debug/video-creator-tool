// opens the Flow settings popover and clicks the options given (normalised text match, icon word allowed), printing what it finds
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const tr = await page.$('button[aria-label="Settings trigger"]'); let b = await tr.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(1200);
for (const w of process.argv.slice(3)) {
  const r = await page.evaluate((w) => { const n = (e) => e.innerText.replace(/\s+/g, ' ').trim(); const el = [...document.querySelectorAll('button,[role=radio],[role=tab],[role=option],[role=menuitem],[role=menuitemradio],li')].find(e => e.offsetParent && (n(e) === w || n(e).replace(/^\S+ /, '') === w || n(e).startsWith(w))); if (!el) return null; const q = el.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, t: n(el), tag: el.tagName, role: el.getAttribute('role') }; }, w);
  console.log(w, JSON.stringify(r)); if (r) { await page.mouse.click(r.x, r.y); await sleep(1200); }
}
console.log('NOW', await page.evaluate(() => document.querySelector('button[aria-label="Settings trigger"]')?.innerText.replace(/\s+/g, ' ')));
await page.screenshot({ path: process.argv[2] });
browser.disconnect(); process.exit(0);
