// probe: scroll the first row's Download button into view, click it, list the menu
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const r = await page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Download"]')][0]; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return { x: q.x + q.width/2, y: q.y + q.height/2 }; });
await sleep(800); await page.mouse.click(r.x, r.y); await sleep(1500);
console.log(await page.evaluate(() => [...document.querySelectorAll('[role=menuitem],[role=menuitemradio],[role=option]')].filter(e=>e.offsetParent).map(e => e.innerText.replace(/\s+/g,' ').trim())));
await page.screenshot({ path: process.argv[2] }); await page.keyboard.press('Escape'); browser.disconnect();
