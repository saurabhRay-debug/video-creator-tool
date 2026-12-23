import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
if (!/project\//.test(page.url())) await page.goto('https://flow.google.com/project/7eb5efcf-f18f-4a62-b05a-7798b1b52110', { waitUntil: 'networkidle2' });
await page.keyboard.press('Escape'); await sleep(1500);
console.log(page.url());
console.log(await page.evaluate(() => JSON.stringify({ tiles: document.querySelectorAll('flow-grid-tile-container').length, videos: [...document.querySelectorAll('video')].map(v => (v.currentSrc || v.src || '').slice(0, 90)).slice(0, 4), tags: [...new Set([...document.querySelectorAll('*')].map(e => e.tagName.toLowerCase()).filter(t => t.includes('-')))].slice(0, 30) })));
browser.disconnect();
