// node make_subs.mjs (repo-root copy in scripts/, preview server on :8000) → out/sub/NN.png + out/subs.json
// Owner 12 Dec: readable subtitles on the whole story (K01–K11). Words + times from Scribe (qa/*.stt.json), mapped onto edl cuts.
// Chunks = spoken phrases (break at ? । ,), max 6 words, white bold Devanagari, thick black outline, centre y 1240 (above the bottom-30 % line).
import puppeteer from 'puppeteer'; import fs from 'fs'; import path from 'path';
const D = process.argv[2]; const E = JSON.parse(fs.readFileSync(path.join(D, 'out/pieces.json')));
const FIX = { 'हां': 'हाँ', 'सिर्फ': 'सिर्फ़' };
const DROP = {};
const subs = [];    // owner 16 Dec: in the split part visual unchanged, subtitle below the face (y 1555)
const IDS = [...new Set(E.cuts.map((c) => c.id))].filter((x) => x.startsWith('R'));
const at = (id, x) => { const C = E.cuts.filter((c) => c.id === id); const c = C.find((c) => x < c.out) || C.at(-1); return c.t + Math.min(c.len, Math.max(0, x - c.in) / c.sp); };   // clip time → video time
for (const id of IDS) { const c = { id };
  const W = JSON.parse(fs.readFileSync(path.join(D, `qa/${c.id}.stt.json`))).words.filter((w) => w.type === 'word' && !(DROP[c.id] || []).some(([a, b]) => w.start >= a && w.start < b));
  let ch = [];
  const flush = () => { if (!ch.length) return; const a = at(id, ch[0].start), b = at(id, ch.at(-1).end);
    subs.push({ text: ch.map((w) => { const m = w.text.match(/^(.*?)([?।,.!]*)$/); return (FIX[m[1]] ?? m[1]) + (m[2] === '?' ? '?' : m[2] === ',' ? ',' : ''); }).join(' ').replace(/ +/g, ' '), a, b, y: a >= E.split - 0.05 ? 1112 : 1298 }); ch = []; };
  // phrases end at ? । , ! ; a phrase of > 6 words is split into even halves (never a 1-word leftover)
  
  const SZ = { R01: [4, 3, 4, 3, 6, 4], R02: [5, 5, 4], R03: [3, 3, 5, 4], R04: [5, 3, 4, 4], R05: [3, 3, 5, 4], R06: [4, 4, 5] }[c.id];   // hand-set chunks: one line each, never a lone 'GK,'
  if (SZ) { let i = 0; for (const n of SZ) { ch = W.slice(i, i + n); i += n; flush(); } if (i !== W.length) throw Error(c.id + ' chunks ' + i + ' != ' + W.length); continue; }
  const ph = [[]]; for (const w of W) { ph.at(-1).push(w); if (/[?।,.!]$/.test(w.text)) ph.push([]); }
  for (const q of ph.filter((x) => x.length)) { const n = Math.ceil(q.length / 6), k = Math.ceil(q.length / n); for (let i = 0; i < q.length; i += k) { ch = q.slice(i, i + k); flush(); } }
}
// each sub stays until the next starts (no flicker gaps < 0.4 s), never past its cut + 0.3
subs.forEach((s, i) => { const n = subs[i + 1]; if (n && n.a - s.b < 0.4) s.b = n.a; });
fs.mkdirSync(path.join(D, 'out/sub'), { recursive: true });
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.goto('http://127.0.0.1:8000/videos/ssc-gd-rules-app/ep1/sub.html'); await p.evaluate(() => document.fonts.ready);
for (const [i, s] of subs.entries()) { await p.evaluate((t) => { const e = document.getElementById('s'); e.textContent = t.text; e.style.top = t.y + 'px'; }, s); await p.evaluate(() => document.fonts.ready);
  s.img = `out/sub/${String(i).padStart(2, '0')}.png`; await p.screenshot({ path: path.join(D, s.img), omitBackground: true }); }
await b.close();
fs.writeFileSync(path.join(D, 'out/subs.json'), JSON.stringify(subs, null, 1)); console.log(subs.length, 'subs'); subs.forEach((s) => console.log(s.a.toFixed(2), s.b.toFixed(2), s.text));
