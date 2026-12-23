// node scripts/flow/_rowids.mjs — Batch view: scroll the whole list top→bottom and print every row's [ID] (deep text incl. shadow DOM). Read only.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage(); const seen = [];
await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.scrollTop = 0; })); await sleep(1000);
for (let k = 0; k < 200; k++) {
  const r = await page.evaluate(() => { const deep = (n) => { let t = ''; const w = (x) => { if (x.nodeType === 3) t += x.textContent; if (x.shadowRoot) w(x.shadowRoot); for (const c of x.childNodes) w(c); }; w(n); return t; };
    return [...document.querySelectorAll('button')].filter((b) => /download/i.test((b.getAttribute('aria-label') || '') + b.innerText)).map((b) => { const m = deep(b.parentElement.parentElement).match(/\[[A-Z]\d\d[A-Z]?\]/g); return m ? [...new Set(m)].join('+') : '?'; }); });
  for (const x of r) if (!seen.includes(x)) seen.push(x);
  const moved = await page.evaluate(() => { const s = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.getBoundingClientRect().x < 600)[0]; if (!s) return false; const b = s.scrollTop; s.scrollTop += 700; return s.scrollTop !== b; });
  await sleep(500); if (!moved) break;
}
console.log(seen.length, seen.join(' ')); browser.disconnect();
