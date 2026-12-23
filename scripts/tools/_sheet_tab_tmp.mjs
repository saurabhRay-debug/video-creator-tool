// temp: tab menu action on the team sheet. node _sheet_tab_tmp.mjs <shot.png> <tabName> <menuItem> [newName]
import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [shot, tab, item, newName] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = (await b.pages()).find((x) => x.url().includes('14BnlEbbHqTL7dMgmxuMsfbDJ_x2KsaP4lgZPwUA7yjA'));
await p.bringToFront();
const box = await p.evaluate((tab) => { const e = [...document.querySelectorAll('.docs-sheet-tab')].find((t) => t.innerText.trim() === tab); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, tab);
if (!box) { console.log('no tab', tab); process.exit(1); }
await p.mouse.click(box.x, box.y); await sleep(1500);
if (item === 'look') { await p.screenshot({ path: shot }); console.log(p.url()); b.disconnect(); process.exit(0); }
await p.mouse.click(box.x, box.y, { button: 'right' }); await sleep(1200);
const it = await p.evaluate((item) => { const e = [...document.querySelectorAll('.goog-menuitem')].find((m) => m.offsetParent && m.innerText.trim().startsWith(item)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, item);
if (!it) { await p.screenshot({ path: shot }); console.log('no menu item', item); process.exit(1); }
await p.mouse.click(it.x, it.y); await sleep(1200);
if (item === 'Rename') { await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.keyboard.type(newName); await p.keyboard.press('Enter'); await sleep(1500); }
if (item === 'Delete') { const ok = await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find((x) => x.offsetParent && x.innerText.trim() === 'OK'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); if (ok) await p.mouse.click(ok.x, ok.y); await sleep(1500); }
console.log(p.url());
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.docs-sheet-tab-name')].map((e) => e.innerText))));
await p.screenshot({ path: shot });
b.disconnect();
