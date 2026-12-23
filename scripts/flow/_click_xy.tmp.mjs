import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage(); await page.mouse.click(+process.argv[2], +process.argv[3]); await sleep(2500); browser.disconnect();
