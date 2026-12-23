import { flowPage, sleep } from '/Users/a1989/video-gen/scripts/flow/lib.mjs';
const { browser, page } = await flowPage();
await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollTop > 0 && e.scrollHeight > e.clientHeight + 50 && e.getBoundingClientRect().x < 1000) e.scrollTop = 0; }); });
await sleep(1500); await page.screenshot({ path: '/tmp/pu_top.png' }); browser.disconnect();
