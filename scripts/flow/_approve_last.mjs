// node scripts/flow/_approve_last.mjs — clicks the LAST visible "Approve" in the agent panel (older timed-out prompts keep stale buttons).
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const tail = await page.evaluate(() => document.body.innerText.slice(-450));
if (/timed out/.test(tail)) { console.log('latest prompt timed out'); browser.disconnect(); process.exit(0); }
const hs = await page.$$('button,[role=button]'); let last = null;
for (const h of hs) if (await h.evaluate((e) => e.offsetParent && /(^|\W)Approve\s*$/.test(e.innerText || ''))) last = h;
if (!last) { console.log('no approve button'); browser.disconnect(); process.exit(0); }
const txt = await page.evaluate(() => (document.body.innerText.match(/[^\n]*costing \d+ credits\?/g) || []).pop() || '');
await last.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(500);
const b = await last.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(3000);
console.log('approved', txt); browser.disconnect();
