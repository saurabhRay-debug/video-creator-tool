import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
const click = async (sel) => { const h = await page.evaluateHandle((s) => [...document.querySelectorAll('button,[role=radio],[role=tab],[role=option]')].find(e => e.offsetParent && (e.getAttribute('aria-label') === s || e.innerText.replace(/\s+/g,' ').trim() === s)), sel); const el = h.asElement(); if (!el) return 'none'; const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(1200); return 'ok'; };
for (const s of process.argv.slice(3)) console.log(s, await click(s));
console.log(await page.evaluate(() => [...document.querySelectorAll('button,[role=radio],[role=tab],[role=option],[role=combobox],[role=menuitem]')].filter(e => e.offsetParent).map(e => (e.getAttribute('aria-label')||'')+' | '+e.innerText.replace(/\s+/g,' ').slice(0,50)+' | '+(e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||e.getAttribute('aria-selected')||'')).slice(-40).join('\n')));
await page.screenshot({ path: process.argv[2] });
browser.disconnect(); process.exit(0);
