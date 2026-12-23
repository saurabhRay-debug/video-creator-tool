import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire('/Users/a1989/video-gen/package.json'); const pp = require('puppeteer-core');
const [file, tab, cell, go] = process.argv.slice(2); const rows = JSON.parse(fs.readFileSync(file));
const b = await pp.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
const p = (await b.pages()).find(x => x.url().includes('1bnlRePysigKAlZLR9LgEzixlPWaSfbg0qgZ6Dw_BHT4'));
const W = ms => new Promise(r => setTimeout(r, ms)); await p.bringToFront();
console.log('tab', await p.evaluate(t => { const e = [...document.querySelectorAll('.docs-sheet-tab')].find(x => x.innerText.trim() === t); if (!e) return [...document.querySelectorAll('.docs-sheet-tab')].map(x => x.innerText); for (const k of ['mousedown', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(k, { bubbles: true })); return 'ok'; }, tab)); await W(2500);
const goto = async c => { await p.click('#t-name-box', { clickCount: 3 }); await p.keyboard.type(c); await p.keyboard.press('Enter'); await W(900); return p.evaluate(() => [document.querySelector('#t-name-box').value, document.querySelector('#t-formula-bar-input').innerText.trim().slice(0, 60), document.querySelector('.docs-sheet-active-tab')?.innerText]); };
const c = cell.replace(/\D/g, ''); console.log(await goto('AB' + (c - 1)), await goto('AB' + c), await goto('P' + c), await goto('A' + (+c + 1))); const now = await goto(cell); console.log(now);
if (go === 'go') { if (now[1]) { console.log('NOT EMPTY, stop'); } else {
  await p.evaluate(rows => { const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br style="mso-data-placement:same-cell">');
    const d = new DataTransfer(); d.setData('text/html', '<table>' + rows.map(r => '<tr>' + r.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') + '</table>');
    d.setData('text/plain', rows.map(r => r.map(x => /[\n\t"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join('\t')).join('\n'));
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, rows);
  await W(5000); console.log('after', await goto(cell), await goto('AB' + c)); } }
await b.disconnect();
