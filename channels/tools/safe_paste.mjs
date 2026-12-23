import { createRequire } from 'module'; import { execSync } from 'child_process'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const ID='1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const [,, file, tab] = process.argv; const rows = JSON.parse(fs.readFileSync(file))[tab];
const clean = v => { v = String(v).replace(/\t/g, ' ').replace(/\r/g, '').trim(); if (v.includes('\n') || v.includes('"')) return '"' + v.replace(/"/g, '""') + '"'; return /^[=+\-@]/.test(v) && isNaN(Number(v)) ? ' ' + v : v; };
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const page = (await b.pages()).find(p => p.url().includes(ID)); await page.bringToFront(); await page.keyboard.press('Escape'); await sleep(300);
const pos = await page.evaluate(n => { const t=[...document.querySelectorAll('.docs-sheet-tab')].find(t=>t.querySelector('.docs-sheet-tab-name').textContent===n); t.scrollIntoView(); const r=t.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; }, tab);
await page.mouse.click(pos.x, pos.y); await sleep(1500);
if ((await page.evaluate(() => document.querySelector('.docs-sheet-active-tab .docs-sheet-tab-name').textContent)) !== tab) throw new Error('wrong tab');
async function go(cell) {
  for (let k = 0; k < 4; k++) {
    await page.click('#t-name-box'); await sleep(400);
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id === 't-name-box');
    if (!focused) { await page.keyboard.press('Escape'); await sleep(500); continue; }   // never type unless the name box has focus
    await page.evaluate(() => document.activeElement.select()); await page.keyboard.type(cell); await page.keyboard.press('Enter'); await sleep(900);
    const v = await page.evaluate(() => document.querySelector('#t-name-box').value);
    if (v.toUpperCase() === cell.toUpperCase() || v.toUpperCase().startsWith(cell.toUpperCase() + ':')) return true;
  }
  throw new Error('could not go to ' + cell);
}
const paste = async text => { execSync('pbcopy', { input: text, env: { ...process.env, LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' } }); await page.keyboard.down('Meta'); await page.keyboard.press('KeyV', { commands: ['Paste'] }); await page.keyboard.up('Meta'); await sleep(5000); };
await go('A3'); await paste(Array.from({ length: 120 }, () => Array(104).fill('').join('\t')).join('\n')); console.log('blanked A3:CZ122');
await go('A3'); await paste(rows.map(r => r.map(clean).join('\t')).join('\n')); console.log('pasted', rows.length);
b.disconnect();
