// node scripts/flow/get_clips.mjs <outDir> ID... — ONE command to fetch Flow clips by their [ID] (Batch view of the open project).
// Set FLOW_PROJ=<project id part> when another project is open in the first Flow tab.
// For each ID: finds the prompt text "[ID] …", climbs to the smallest ancestor that holds exactly ONE download button
// (so a neighbour row's button is never used — the old row_dl mixed rows up), clicks it, picks 720p/Original, saves <ID>.mp4.
// Prints a status line per ID: saved / exists / FAILED (Flow refused the prompt) / PENDING (still generating) / MISSING.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const [outArg, ...IDS] = process.argv.slice(2); const out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage(); await page.bringToFront();
// Batch view (rows with prompt text); ignore if already on
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.offsetParent && /settings/i.test(x.getAttribute('aria-label') || '') && x.closest('header')); });
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
const g2id = {}, done = {}; let cur = null;
cdp.on('Browser.downloadWillBegin', (e) => { g2id[e.guid] = { id: cur, name: e.suggestedFilename }; });
cdp.on('Browser.downloadProgress', (e) => { if (e.state === 'completed') done[e.guid] = true; });
const scrollAll = (dy) => page.evaluate((dy) => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.scrollTop = dy < 0 ? 0 : e.scrollTop + dy; }), dy);
const findRow = (id) => page.evaluate((id) => {
  // 2026-12-04: Flow moved the row prompt text into shadow DOM → read each download button's row text deep (incl. shadow roots)
  const deep = (n) => { let t = ''; const w = (x) => { if (x.nodeType === 3) t += x.textContent; if (x.shadowRoot) w(x.shadowRoot); for (const c of x.childNodes) w(c); }; w(n); return t; };
  const tag = `[${id}]`;
  for (const b of document.querySelectorAll('button')) {
    if (!/download/i.test((b.getAttribute('aria-label') || '') + b.innerText) || b.closest('flow-video-tile,flow-grid-tile-container')) continue;
    let p = b; for (let k = 0; k < 4 && p; k++) { p = p.parentElement; if (!p) break; const t = deep(p); const ids = [...new Set(t.match(/\[[A-Z]\d\d[A-Z]?\]/g) || [])];
      if (!ids.length) continue; if (ids.length > 1) break; if (ids[0] !== tag) break;
      if (/Failed/.test(t) && /violate|refunded/.test(t)) return { state: 'failed' };
      b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return { state: 'ok', x: q.x + q.width / 2, y: q.y + q.height / 2 }; }
  }
  return null;
}, id);
const pick = () => page.evaluate(() => { const items = [...document.querySelectorAll('button,[role=menuitem],li,div')].filter((e) => e.offsetParent && e.children.length <= 3);
  for (const re of [/720p/i, /original/i, /1080p/i]) { const e = items.find((x) => re.test(x.innerText || '') && (x.innerText || '').length < 40); if (e) { const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; } } return null; });
const status = {};
// 2026-12-05 FAST: ONE top→bottom pass. At every scroll step read ALL rendered rows that have a download button,
// download each wanted id the moment its row is visible. (Old way: 30 scrolls per missing id → 20 min/round for 60 ids.)
const want = IDS.filter((id) => { if (fs.existsSync(path.join(out, `${id}.mp4`))) { status[id] = 'exists'; return false; } return true; });
const visible = () => page.evaluate(() => {
  const deep = (n) => { let t = ''; const w = (x) => { if (x.nodeType === 3) t += x.textContent; if (x.shadowRoot) w(x.shadowRoot); for (const c of x.childNodes) w(c); }; w(n); return t; };
  const ids = new Set();
  for (const b of document.querySelectorAll('button')) {
    if (!/download/i.test((b.getAttribute('aria-label') || '') + b.innerText) || b.closest('flow-video-tile,flow-grid-tile-container')) continue;
    let p = b; for (let k = 0; k < 4 && p; k++) { p = p.parentElement; if (!p) break; const f = [...new Set(deep(p).match(/\[[A-Z]\d\d[A-Z]?\]/g) || [])]; if (!f.length) continue; if (f.length === 1) ids.add(f[0].slice(1, -1)); break; }
  }
  return [...ids]; });
const sTop = () => page.evaluate(() => { let s = 0; document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) s += e.scrollTop; }); return s; });
await scrollAll(-1e7); await sleep(800);
let same = 0, last = -1;
for (let step = 0; step < 400 && want.some((id) => !status[id]) && same < 3; step++) {
  for (const raw of await visible()) { const id = raw.replace(/B$/, ''); const key = want.find((w) => w === id || w === raw); if (!key || status[key]) continue;
    let r = await findRow(raw); if (!r) continue;
    if (r.state === 'failed') { status[key] = 'FAILED (Flow refused)'; continue; }
    await sleep(400); r = await findRow(raw); if (!r || r.state !== 'ok') continue;
    cur = key; const n0 = Object.keys(g2id).length; await page.mouse.click(r.x, r.y); await sleep(1800);
    if (Object.keys(g2id).length > n0) { status[key] = 'downloading'; continue; }
    let m = null; for (let i = 0; i < 4 && !m; i++) { m = await pick(); if (!m) await sleep(600); }
    if (!m) { status[key] = 'no menu'; await page.keyboard.press('Escape'); continue; }
    cur = key; await page.mouse.click(m.x, m.y); status[key] = 'downloading'; await sleep(1500);
  }
  await scrollAll(600); await sleep(450); const t = await sTop(); same = t === last ? same + 1 : 0; last = t;
}
for (const id of want) if (!status[id]) status[id] = 'PENDING';
for (let s = 0; s < 240; s += 3) { const g = Object.keys(g2id); if (!g.length || g.every((x) => done[x])) break; await sleep(3000); }
// 2026-12-03 verify: Flow sometimes hands over the NEIGHBOUR row's file. Its caption-filename tells the truth, so with
// BATCH=<batch.txt> every file is matched to the prompt that shares the rarest caption words (IDF score) and saved under THAT id.
const PROMPTS = {}; if (process.env.BATCH) for (const m of fs.readFileSync(process.env.BATCH, 'utf8').matchAll(/^\[([A-Z0-9]+)\]\s*([^\n]+)/gm)) PROMPTS[m[1].replace(/B$/, '')] = new Set(m[2].toLowerCase().match(/[a-z]+/g));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, '');
const bestId = (name) => { const ids = Object.keys(PROMPTS); if (!ids.length) return null;
  const words = [...new Set((name.replace(/_[0-9a-f]{6,}\.mp4$/, '').toLowerCase().match(/[a-z]+/g) || []).filter((w) => w.length > 2))];
  const has = (id, w) => [...PROMPTS[id]].some((p) => p === w || stem(p) === stem(w));
  const sc = ids.map((id) => [id, words.reduce((a, w) => { const df = ids.filter((j) => has(j, w)).length; return a + (df && has(id, w) ? 1 / df : 0); }, 0)]).sort((a, b) => b[1] - a[1]);
  return { id: sc[0][0], sure: sc[0][1] > 0 && sc[0][1] >= 1.5 * (sc[1] ? sc[1][1] : 0) }; };
for (const [g, { id, name }] of Object.entries(g2id)) { const f = path.join(out, name); if (!(id && done[g] && fs.existsSync(f))) continue;
  const b = bestId(name); let to = id;
  if (b && b.id !== id) { to = b.id; status[id] = `⚠ Flow gave ${b.id}'s clip`; }
  const dst = path.join(out, `${to}.mp4`);
  if (fs.existsSync(dst)) { fs.unlinkSync(f); if (to !== id) status[id] += ` (already have ${to})`; continue; }
  fs.renameSync(f, dst); status[to] = `saved (${name})${b && !b.sure ? ' · CHECK caption match weak' : ''}${to !== id ? ` · was asked as ${id}` : ''}`; }
for (const id of IDS) console.log(`${id}: ${status[id] || '?'}`);
console.log('BUSY ' + await page.evaluate(() => { const deep = (n) => { let t = ''; const w = (x) => { if (x.nodeType === 3) t += x.textContent + ' '; if (x.shadowRoot) w(x.shadowRoot); for (const c of x.childNodes) w(c); }; w(n); return t; }; return (deep(document.body).match(/Queued|Generating|\d+%/g) || []).length; }));
browser.disconnect(); process.exit(0);
