import { flowPage, sleep } from './flow/lib.mjs';
const want = process.argv[2]; // count of "these N"
const { browser, page } = await flowPage();
const key = new RegExp('kick off these ' + want + ' video generations, costing (\\d+) credits', 'g');
let txt = '', before = 0;
for (let i = 0; i < 70; i++) {
  txt = await page.evaluate(() => document.body.innerText);
  const hits = txt.match(key) || [];
  const approvals = (txt.match(/\nApprove\n/g) || []).length;
  if (hits.length && /\ncheck\nApprove\ncheck\nAlways approve/.test(txt.slice(txt.lastIndexOf(hits[hits.length - 1])))) break;
  await sleep(3000);
}
console.log((txt.match(key) || []).slice(-1)[0] || 'NO COST MESSAGE');
const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,div,span')].filter(e => e.offsetParent && e.innerText && e.innerText.trim() === 'Approve').pop());
const el = h.asElement(); if (el) { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(4000); console.log('approved'); }
browser.disconnect(); process.exit(0);
