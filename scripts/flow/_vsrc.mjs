// node scripts/flow/_vsrc.mjs — Batch view: for every row, the [ID] in its prompt + its <video> src (read only, scrolls).
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage(); const map = {};
for (let k = 0; k < 60; k++) {
  const r = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => { let p = v; let id = null; for (let i = 0; i < 12 && p && !id; i++) { p = p.parentElement; const m = (p?.innerText || '').match(/\[([A-Z]\d\d[A-Z]?)\]/g); if (m && new Set(m).size === 1) id = m[0].slice(1, -1); else if (m && m.length > 1) break; } return [id, v.currentSrc || v.src || (v.querySelector('source') || {}).src]; }));
  for (const [id, s] of r) if (id && s) map[id] = s;
  const moved = await page.evaluate(() => { let best = null; for (const e of document.querySelectorAll('*')) { if (e.scrollHeight > e.clientHeight + 200 && /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.getBoundingClientRect().x < 900) { if (!best || e.scrollHeight > best.scrollHeight) best = e; } } if (!best) return false; const b = best.scrollTop; best.scrollTop += 500; return best.scrollTop !== b; });
  await sleep(500); if (!moved) break;
}
console.log(JSON.stringify(map)); browser.disconnect();
