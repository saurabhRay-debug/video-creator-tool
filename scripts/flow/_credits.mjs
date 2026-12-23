// node scripts/flow/_credits.mjs <shot.png> — clicks the ULTRA badge and screenshots (shows credits)
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=button],div')].find(e => e.offsetParent && (e.innerText||'').trim()==='ULTRA'));
const el = h.asElement(); const b = await el.boundingBox(); await page.mouse.click(b.x+b.width/2, b.y+b.height/2); await sleep(2500);
const t = await page.evaluate(() => document.body.innerText); console.log((t.match(/.{0,60}credit.{0,60}/gi)||[]).join('\n'));
await page.screenshot({ path: process.argv[2] }); await page.keyboard.press('Escape'); browser.disconnect();
