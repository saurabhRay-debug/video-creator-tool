// node scripts/flow/_click_label.mjs "<button text regex>" <shot.png> — click the first visible button whose text/aria-label matches.
import { flowPage, sleep } from './lib.mjs';
const [re, shot] = process.argv.slice(2); const { browser, page } = await flowPage();
const h = await page.evaluateHandle((re) => [...document.querySelectorAll('button,[role=button],a')].find((e) => e.offsetParent && new RegExp(re).test((e.innerText || '') + ' ' + (e.getAttribute('aria-label') || ''))), re);
const el = h.asElement(); if (!el) { console.log('not found'); process.exit(1); }
const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(3000);
await page.screenshot({ path: shot }); console.log('clicked'); browser.disconnect();
