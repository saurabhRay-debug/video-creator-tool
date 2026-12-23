import { createRequire } from 'module'; import { execSync } from 'child_process'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const ID='1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w'; const sleep = ms => new Promise(r => setTimeout(r, ms));
const data = JSON.parse(fs.readFileSync('long_paste.json','utf8'));
const clean = v => { v = String(v).replace(/\t/g, ' ').replace(/\r/g, '').trim(); if (v.includes('\n') || v.includes('"')) return '"' + v.replace(/"/g, '""') + '"'; return /^[=+\-@]/.test(v) && isNaN(Number(v)) ? ' ' + v : v; };
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const page = (await b.pages()).find(p => p.url().includes(ID)); await page.bringToFront(); await page.keyboard.press('Escape');
const tabs = () => page.evaluate(() => [...document.querySelectorAll('.docs-sheet-tab')].map(t => { const r = t.getBoundingClientRect(); return { name: t.querySelector('.docs-sheet-tab-name').textContent, active: t.classList.contains('docs-sheet-active-tab'), x: r.x + r.width/2, y: r.y + r.height/2 }; }));
const menu = async text => page.evaluate(text => { const el = [...document.querySelectorAll('.goog-menuitem')].find(e => e.offsetParent !== null && e.textContent.trim().startsWith(text)); if (!el) return false; for (const t of ['mouseover','mousedown','mouseup','click']) el.dispatchEvent(new MouseEvent(t, { bubbles: true })); return true; }, text);
const go = async cell => { await page.click('#t-name-box'); await sleep(250); await page.keyboard.type(cell); await page.keyboard.press('Enter'); await sleep(500); };
const paste = async rows => { execSync('pbcopy', { input: rows.map(r => r.map(clean).join('\t')).join('\n'), env: { ...process.env, LANG:'en_US.UTF-8', LC_ALL:'en_US.UTF-8' } }); await page.keyboard.down('Meta'); await page.keyboard.press('KeyV', { commands: ['Paste'] }); await page.keyboard.up('Meta'); await sleep(4500); };
const open = async name => { await page.evaluate(n => { const t=[...document.querySelectorAll('.docs-sheet-tab')].find(t=>t.querySelector('.docs-sheet-tab-name').textContent===n); t?.scrollIntoView(); }, name); await sleep(400); const t = (await tabs()).find(x => x.name === name); if (!t) throw new Error('no tab ' + name); await page.mouse.click(t.x, t.y); await sleep(1500); };
const dropdown = async () => { const dd = await page.evaluate(() => { const t = document.querySelector('.docs-sheet-active-tab'); t.scrollIntoView(); const d = t.querySelector('.docs-sheet-tab-dropdown'); const r = d.getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 }; }); await page.mouse.click(dd.x, dd.y); await sleep(900); };
const rename = async name => { for (let k = 0; k < 3; k++) { await dropdown(); if (!(await menu('Rename'))) { await page.keyboard.press('Escape'); continue; } await sleep(800);
  if (!(await page.evaluate(() => !!document.activeElement?.closest('.docs-sheet-tab')))) { await page.keyboard.press('Escape'); await sleep(500); continue; }
  await page.keyboard.down('Meta'); await page.keyboard.press('KeyA'); await page.keyboard.up('Meta'); await page.keyboard.type(name); await page.keyboard.press('Enter'); await sleep(1200);
  if ((await tabs()).some(x => x.name === name)) return true; } return false; };
// renames
for (const [o, n] of Object.entries(data.__rename)) { if ((await tabs()).some(x => x.name === o)) { await open(o); console.log('rename', o, '->', await rename(n)); } }
// lists

// data
for (const name of Object.keys(data).filter(k => !k.startsWith('__'))) { await open(name); await go('A3'); await paste(data[name]); await go('O3'); console.log(name, await page.evaluate(() => document.querySelector('#t-formula-bar-input')?.innerText.trim().slice(0, 40))); }
// delete IG-3
for (const n of data.__delete) { if (!(await tabs()).some(x => x.name === n)) continue; await open(n); await dropdown(); await menu('Delete'); await sleep(1200);
  const ok = await page.evaluate(() => { const btn = [...document.querySelectorAll('button, [role=button]')].find(e => e.offsetParent !== null && /^(OK|Delete)$/i.test(e.textContent.trim())); if (btn) { btn.click(); return btn.textContent.trim(); } return false; }); await sleep(1500); console.log('delete', n, ok); }
await page.screenshot({ path: 'after_paste.png' }); console.log((await tabs()).map(x => x.name));
b.disconnect();
