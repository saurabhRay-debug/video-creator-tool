import { flowPage } from '/Users/a1989/video-gen/scripts/flow/lib.mjs';
const t0 = Date.now(); const { browser, page } = await flowPage(); console.log('connected', Date.now() - t0, page.url());
console.log(await page.evaluate(() => document.visibilityState + ' ' + document.querySelectorAll('button').length)); browser.disconnect();
