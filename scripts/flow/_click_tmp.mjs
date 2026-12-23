import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const dpr = await page.evaluate(()=>devicePixelRatio); const [x,y]=[+process.argv[2],+process.argv[3]];
await page.mouse.click(x/dpr, y/dpr); await sleep(+process.argv[5]||6000);
await page.screenshot({ path: process.argv[4] }); console.log(page.url(), dpr); browser.disconnect();
