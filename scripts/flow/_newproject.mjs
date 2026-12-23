// node scripts/flow/_newproject.mjs <shot.png> — clicks the "New project" button on the Flow home tab.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,a,[role=button]')].find(e => /New project/i.test(e.innerText || '')));
const el = h.asElement(); const b = await el.boundingBox();
await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(8000);
await page.screenshot({ path: process.argv[2] }); console.log(page.url()); browser.disconnect();
