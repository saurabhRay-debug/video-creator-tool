// node scripts/flow/_home.mjs — goes to the Flow home (project list) of the current account.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const u = page.url().match(/^(https:\/\/flow\.google\.com\/(?:u\/\d+\/)?)/); await page.goto(u ? u[1] : 'https://flow.google.com/', { waitUntil: 'domcontentloaded' }); await sleep(6000);
console.log(page.url()); browser.disconnect();
