import { flowPage } from './lib.mjs';
const { browser, page } = await flowPage(); const t = await page.evaluate(() => document.body.innerText); console.log(t.slice(-2500)); await page.screenshot({ path: process.argv[2] }); browser.disconnect();
