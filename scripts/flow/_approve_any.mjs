// node scripts/flow/_approve_any.mjs — clicks a visible agent "Approve" button (any account layout). Prints the cost line.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const t = await page.evaluate(() => (document.body.innerText.match(/[^\n]*costing \d+ credits\?/g) || []).pop() || '');
const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=button],[role=menuitem],[role=radio]')].filter((e) => e.offsetParent && /^(check\s*)?approve$/i.test((e.innerText || '').trim())).pop());
const el = h.asElement(); let ok = false;
if (el) { const b = await el.boundingBox(); if (b) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); ok = true; } }
console.log(ok ? 'approved' : 'no approve button', t); await sleep(1500); browser.disconnect(); process.exit(0);
