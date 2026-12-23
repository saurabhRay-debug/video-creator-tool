// node scripts/flow/_agent_on.mjs <shot.png> — clicks the "Agent" chip in the prompt bar of the open Flow project.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=button]')].find(e => e.offsetParent && ((e.innerText || '').trim() === 'Agent' || (/^flow agent$/i.test(e.getAttribute('aria-label') || '') && e.getAttribute('aria-pressed') !== 'true'))));
const el = h.asElement(); if (!el) { console.log('no Agent chip'); process.exit(1); }
const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(4000);
await page.screenshot({ path: process.argv[2] }); browser.disconnect();
