import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const dd = await page.evaluate(() => { const e = [...document.querySelectorAll('button,[role=combobox]')].find(e => e.offsetParent && /Omni|Veo/.test(e.innerText) && e.innerText.length < 40 && !/Video ·/.test(e.innerText)); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
console.log('dd', dd); if (dd) { await page.mouse.click(dd.x, dd.y); await sleep(1200); }
console.log(await page.evaluate(() => [...document.querySelectorAll('[role=option],[role=menuitem],[role=menuitemradio],li')].filter(e => e.offsetParent).map(e => e.innerText.replace(/\s+/g, ' ').trim()).join('\n')));
await page.screenshot({ path: process.argv[2] }); await page.keyboard.press('Escape');
browser.disconnect(); process.exit(0);
