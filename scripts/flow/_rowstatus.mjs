// node scripts/flow/_rowstatus.mjs PREFIX — scrolls the Flow list view and prints each [PREFIXnn] row's tile status (Failed / Queued / NN% / done)
import { flowPage, sleep } from './lib.mjs';
const pre = process.argv[2] || 'J';
const { browser, page } = await flowPage();
const seen = {};
for (let k = 0; k < 60; k++) {
  const rows = await page.evaluate((pre) => {
    const caps = [...document.querySelectorAll('*')].filter((e) => e.childElementCount === 0 && new RegExp('^\\[' + pre + '\\d\\d\\]').test((e.textContent || '').trim()) && e.offsetParent);
    const tiles = [...document.querySelectorAll('*')].filter((e) => e.offsetParent && /^(Failed|Queued|\d+%)$/.test((e.textContent || '').trim()) && e.childElementCount === 0);
    return caps.map((c) => { const r = c.getBoundingClientRect(); const id = c.textContent.trim().slice(1, 4);
      const near = tiles.find((t) => { const q = t.getBoundingClientRect(); return Math.abs(q.top - r.top) < 260 && q.left < r.left; });
      return [id, near ? near.textContent.trim() : 'done', Math.round(r.top)]; });
  }, pre);
  for (const [id, st] of rows) seen[id] = seen[id] && seen[id] !== 'done' ? seen[id] : st;
  const more = await page.evaluate(() => { const s = [...document.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientWidth > 600); if (!s) return false; const b = s.scrollTop; s.scrollTop += 700; return s.scrollTop !== b; });
  if (!more) break; await sleep(500);
}
console.log(Object.entries(seen).sort().map(([a, b]) => a + ':' + b).join(' '));
browser.disconnect();
