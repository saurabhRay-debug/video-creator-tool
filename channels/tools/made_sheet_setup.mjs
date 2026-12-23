// One-time setup of the "made videos" sheet (owner's sheet 1bnlRe…): title, tabs Long Video + Short Video,
// formatted header rows copied from the plan sheet, then the data rows (plain paste).
// Usage: node channels/tools/made_sheet_setup.mjs <made_sheet.json> <step>
//   steps: tabs | header | data
import { createRequire } from 'module'; import { execSync } from 'child_process'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const NEW = '1bnlRePysigKAlZLR9LgEzixlPWaSfbg0qgZ6Dw_BHT4', OLD = '1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w';
const [,, file, step] = process.argv; const D = JSON.parse(fs.readFileSync(file, 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null, protocolTimeout: 60000 });
setTimeout(() => { console.log('TIMEOUT'); process.exit(1); }, 170000);
const pages = await b.pages();
const pn = pages.find(p => p.url().includes(NEW)), po = pages.find(p => p.url().includes(OLD));
const tabs = p => p.evaluate(() => [...document.querySelectorAll('.docs-sheet-tab-name')].map(t => t.textContent));
async function openTab(p, name) {
  const pos = await p.evaluate(n => { const t = [...document.querySelectorAll('.docs-sheet-tab')].find(t => t.querySelector('.docs-sheet-tab-name').textContent === n); if (!t) return null; t.scrollIntoView(); const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, name);
  if (!pos) throw new Error('no tab ' + name);
  await p.mouse.click(pos.x, pos.y); await sleep(1500);
  if ((await p.evaluate(() => document.querySelector('.docs-sheet-active-tab .docs-sheet-tab-name').textContent)) !== name) throw new Error('wrong tab');
}
async function go(p, cell) {
  for (let k = 0; k < 4; k++) {
    await p.click('#t-name-box'); await sleep(400);
    if (!(await p.evaluate(() => document.activeElement && document.activeElement.id === 't-name-box'))) { await p.keyboard.press('Escape'); await sleep(500); continue; }
    await p.evaluate(() => document.activeElement.select()); await p.keyboard.type(cell); await p.keyboard.press('Enter'); await sleep(900);
    const v = await p.evaluate(() => document.querySelector('#t-name-box').value);
    if (v.toUpperCase() === cell.toUpperCase() || v.toUpperCase().startsWith(cell.split(':')[0].toUpperCase())) return;
  }
  throw new Error('could not go to ' + cell);
}
const key = async (p, k) => { await p.keyboard.down('Meta'); await p.keyboard.press(k, { commands: [k === 'KeyC' ? 'Copy' : 'Paste'] }); await p.keyboard.up('Meta'); await sleep(2500); };
async function renameTab(p, from, to) {
  const pos = await p.evaluate(n => { const t = [...document.querySelectorAll('.docs-sheet-tab')].find(t => t.querySelector('.docs-sheet-tab-name').textContent === n); const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, from);
  await p.mouse.click(pos.x, pos.y, { button: 'right' }); await sleep(1000);
  const mi = await p.evaluate(() => { const m = [...document.querySelectorAll('.goog-menuitem')].find(e => e.offsetParent && /^Rename/.test(e.innerText.trim())); if (!m) return null; const r = m.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (!mi) throw new Error('no Rename item');
  await p.mouse.click(mi.x, mi.y); await sleep(900);
  const editing = await p.evaluate(() => { const e = document.activeElement; return { ce: !!(e && e.isContentEditable), tag: e && e.tagName, cls: e && String(e.className).slice(0, 60), inTab: !!(e && e.closest && e.closest('.docs-sheet-tab')), txt: e && (e.innerText || e.value || '').slice(0, 30) }; });
  console.log('active', JSON.stringify(editing));
  if (!editing.ce || !editing.inTab) throw new Error('tab not in edit mode');
  await p.evaluate(() => document.execCommand('selectAll')); await p.keyboard.type(to); await p.keyboard.press('Enter'); await sleep(1200);
}
if (step === 'tabs') {
  await pn.bringToFront(); await sleep(500);
  await pn.evaluate(() => [...document.querySelectorAll('[role=button],button,div')].find(e => e.innerText && e.innerText.trim() === 'OK' && e.offsetParent)?.click());
  let t = await tabs(pn);
  if (t.includes('Sheet1')) await renameTab(pn, 'Sheet1', 'Long Video');
  t = await tabs(pn);
  if (!t.includes('Short Video')) {
    await pn.evaluate(() => document.querySelector('.docs-sheet-add-button, [aria-label="Add Sheet"]')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));
    await pn.evaluate(() => document.querySelector('.docs-sheet-add-button, [aria-label="Add Sheet"]')?.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })));
    await sleep(2000);
    t = await tabs(pn); const nw = t.find(x => /^Sheet\d+$/.test(x));
    if (nw) await renameTab(pn, nw, 'Short Video');
  }
  // title
  const title = 'Made Videos · Long + Short';
  await pn.click('.docs-title-input'); await sleep(500);
  await pn.evaluate(() => document.activeElement.select?.()); await pn.keyboard.type(title); await pn.keyboard.press('Enter'); await sleep(1500);
  console.log('tabs now', await tabs(pn), 'title', await pn.title());
} else if (step === 'header') {
  for (const [oldTab, newTab, last] of [['Long Channel 1 · Past Unseen', 'Long Video', 'AU'], ['Shorts IG-1 · इतिहास', 'Short Video', 'AV']]) {
    await po.bringToFront(); await sleep(600); await openTab(po, oldTab); await go(po, `A1:${last}2`); await key(po, 'KeyC');
    await pn.bringToFront(); await sleep(600); await openTab(pn, newTab); await go(pn, 'A1'); await key(pn, 'KeyV'); await sleep(2000);
    console.log('header copied', oldTab, '->', newTab);
  }
} else if (step === 'data') {
  const clean = v => { v = String(v).replace(/\t/g, ' ').replace(/\r/g, '').trim(); if (v.includes('\n') || v.includes('"')) return '"' + v.replace(/"/g, '""') + '"'; return /^[=+\-@]/.test(v) && isNaN(Number(v)) ? ' ' + v : v; };
  await pn.bringToFront(); await sleep(500);
  for (const t of ['Short Video', 'Long Video']) {
    const rows = D[t].slice(2); if (!rows.length) { console.log(t, 'no rows'); continue; }
    await openTab(pn, t); await go(pn, 'A3');
    execSync('pbcopy', { input: rows.map(r => r.map(clean).join('\t')).join('\n'), env: { ...process.env, LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' } });
    await key(pn, 'KeyV'); await sleep(3000); console.log('pasted', rows.length, 'rows into', t);
  }
}
b.disconnect(); process.exit(0);
