import { flowPage, sleep } from '/Users/a1989/video-gen/scripts/flow/lib.mjs';
const { browser, page } = await flowPage(); await page.bringToFront(); await sleep(1500);
await page.screenshot({ path: process.argv[2] }); console.log(page.url()); console.log((await page.evaluate(()=>document.body.innerText)).slice(0,600)); browser.disconnect();
