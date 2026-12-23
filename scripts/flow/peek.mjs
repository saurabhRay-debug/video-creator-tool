// node scripts/flow/peek.mjs out.png [clickRegex]  — optionally click, then screenshot + list controls.
import { flowPage, clickText, controls, sleep } from './lib.mjs';
const [out, click] = process.argv.slice(2);
const { browser, page } = await flowPage();
if (click) { console.log('click', click, await clickText(page, new RegExp(click))); await sleep(1500); }
await page.screenshot({ path: out });
console.log((await controls(page)).join('\n'));
browser.disconnect();
