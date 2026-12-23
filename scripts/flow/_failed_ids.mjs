// node scripts/flow/_failed_ids.mjs — Batch view: lists [ID]s whose tile says Failed, and ids still generating (read only, scrolls the list).
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const fail = new Set(), pend = new Set(), seen = new Set();
for (let k = 0; k < 40; k++) {
  const r = await page.evaluate(() => { const out = []; for (const e of document.querySelectorAll('div')) { const t = e.innerText || ''; const m = t.match(/^\[([A-Z]\d\d[A-Z]?)\]/m); if (!m || t.length > 3000 || e.querySelectorAll('div').length > 60) continue; out.push([m[1], /Failed/.test(t), /%|Generating|Queued/i.test(t)]); } return out; });
  for (const [id, f, p] of r) { seen.add(id); if (f) fail.add(id); if (p) pend.add(id); }
  const moved = await page.evaluate(() => { const s = [...document.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 200 && e.getBoundingClientRect().x < 900 && getComputedStyle(e).overflowY !== 'visible'); if (!s) return false; const b = s.scrollTop; s.scrollTop += 600; return s.scrollTop !== b; });
  await sleep(700); if (!moved) break;
}
console.log('seen', seen.size, 'FAILED', [...fail].sort().join(' '), '| pending', [...pend].sort().join(' ')); browser.disconnect();
