// probe: click at CSS x,y and list the visible menu items
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const [x, y] = process.argv.slice(3).map(Number);
console.log(await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y)?.closest('button'); return e ? (e.getAttribute('aria-label') || '') + ' | ' + e.innerText : 'none'; }, x, y));
await page.mouse.click(x, y); await sleep(1500);
console.log(await page.evaluate(() => [...document.querySelectorAll('[role=menuitem],[role=menu] button,[role=option]')].filter(e => e.offsetParent).map(e => e.innerText.replace(/\s+/g, ' ').trim()).join('\n')));
await page.screenshot({ path: process.argv[2] });
browser.disconnect(); process.exit(0);
