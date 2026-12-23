// builds tests/mock20..100.json and replaces repeats in mock02..19. node bank/assemble.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { rngFrom, oneR, oneM, makeR, makeM } from './gen.mjs';
const B = path.dirname(fileURLToPath(import.meta.url)), T = path.join(B, '../tests');
const norm = s => s.replace(/[^ऀ-ॿa-zA-Z0-9]/g, '');
const keys = q => { const n = norm(q[2]); const k = [norm(q[2]) + '|' + [...q[3]].map(norm).sort().join('|'), norm(q[3][q[4]]) + '|' + n.replace(/[^ऀ-ॿ]/g, '').slice(0, 20)]; if (n.length >= 34) k.push(q[0] + '|' + n.slice(0, 40)); return k; };
const seen = new Set(); const fresh = q => !keys(q).some(k => seen.has(k)); const take = q => keys(q).forEach(k => seen.add(k));
const ok = q => q[2] && q[2].length >= 8 && Array.isArray(q[3]) && q[3].length === 4 && new Set(q[3]).size === 4 && q[3].every(x => x) && [0, 1, 2, 3].includes(q[4]) && q[5] && q[5].length >= 8;
// bank pools
const pools = { S: [], G: [] };
for (const f of fs.readdirSync(B).filter(x => /^[sg]\d+\.json$/.test(x)).sort()) for (const q of JSON.parse(fs.readFileSync(path.join(B, f)))) if (ok(q)) pools[q[0]].push(q);
const groupOf = q => q[0] === 'S' ? ({ 'भौतिकी': 'p', 'रसायन': 'c' }[q[1]] || 'b') : ({ 'इतिहास': 'h', 'कला-संस्कृति': 'h', 'राजव्यवस्था': 'pol', 'भूगोल': 'geo', 'अर्थव्यवस्था': 'eco', 'विज्ञान-तकनीक': 'st' }[q[1]] || 'misc');
const PLAN = { S: ['p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p', 'c', 'b', 'p'], G: ['h', 'pol', 'geo', 'misc', 'eco', 'h', 'pol', 'geo', 'st', 'misc', 'h', 'pol', 'geo', 'misc', 'h', 'eco', 'geo', 'st', 'misc', 'h'] };
const used = new Set(); const LPREF = { e: ['e', 'm', 'h'], m: ['m', 'e', 'h'], h: ['h', 'm', 'e'] };
function bankPick(sec, grp, L, r) {
  for (const pass of [0, 1, 2]) for (const lv of LPREF[L]) {
    const c = pools[sec].filter(q => (pass === 2 || groupOf(q) === grp) && q[6] === lv && !used.has(q) && fresh(q));
    if (c.length) { const q = c[Math.floor(r() * c.length)]; used.add(q); take(q); return q.slice(0, 6); }
    if (pass === 0) continue;
  }
  return null;
}
function gen(fn, r, L) { for (let i = 0; i < 400; i++) { const q = fn(r, L); if (ok(q) && fresh(q)) { take(q); return q; } } throw 'gen exhausted'; }
const LVN = { e: 'आसान', m: 'मध्यम', h: 'कठिन' }, LN = { e: 0, m: 1, h: 2 };
// fix answer spread: rotate options of items whose answer is most common
function spread(qs, r) { for (let it = 0; it < 500; it++) { const a = [0, 0, 0, 0]; qs.forEach(q => a[q[4]]++); const lo = a.indexOf(Math.min(...a)), hi = a.indexOf(Math.max(...a)); if (a[lo] >= 20) return; const c = qs.filter(q => q[4] === hi && !/^(केवल|न I|I और|दोनों|कोई नहीं|इनमें से)/.test(q[3][0] + q[3][1])); const q = c[Math.floor(r() * c.length)]; if (!q) return; [q[3][hi], q[3][lo]] = [q[3][lo], q[3][hi]]; q[4] = lo; } }
const report = [];
// 1) existing 01..19 in order: keep fresh, replace repeats
for (let n = 1; n <= 19; n++) {
  const f = path.join(T, `mock${String(n).padStart(2, '0')}.json`); const d = JSON.parse(fs.readFileSync(f)); const L = d.level === 'आसान' ? 'e' : d.level === 'मध्यम' ? 'm' : 'h'; const r = rngFrom(9000 + n); let rep = 0;
  d.q = d.q.map(q => { if (fresh(q)) { take(q); return q; } rep++; if (q[0] === 'R') return gen(oneR, r, LN[L]); if (q[0] === 'M') return gen(oneM, r, LN[L]); const g = bankPick(q[0], groupOf(q), L, r); if (!g) throw 'bank empty'; return g; });
  if (n > 1) { if (rep) spread(d.q, r); fs.writeFileSync(f, JSON.stringify(d)); } report.push(`mock${n}: replaced ${rep}`);
}
// 2) new 20..100
let reused = 0; const reuse = { S: [], G: [] }; for (let n = 1; n <= 19; n++) for (const x of JSON.parse(fs.readFileSync(path.join(T, `mock${String(n).padStart(2, "0")}.json`))).q) if (x[0] in reuse) reuse[x[0]].push(x);
const lvOf = n => n <= 46 ? 'e' : n <= 73 ? 'm' : 'h';
for (let n = 20; n <= 100; n++) {
  const L = lvOf(n), r = rngFrom(20261219 + n * 7919), q = [];
  const Rs = makeR(r, LN[L]); for (const x of Rs) q.push(ok(x) && fresh(x) ? (take(x), x) : gen(oneR, r, LN[L]));
  const Ms = makeM(r, LN[L]); for (const x of Ms) q.push(ok(x) && fresh(x) ? (take(x), x) : gen(oneM, r, LN[L]));
  for (const sec of ['S', 'G']) for (const grp of PLAN[sec]) { const b = bankPick(sec, grp, L, r); if (!b) { const c = reuse[sec].filter(x => !q.includes(x) && groupOf(x) === grp).concat(reuse[sec].filter(x => !q.includes(x))); const x = c[0]; reuse[sec].splice(reuse[sec].indexOf(x), 1); reused++; q.push(x); continue; } q.push(b); }
  spread(q, r);
  fs.writeFileSync(path.join(T, `mock${n}.json`), JSON.stringify({ title: `मॉक टेस्ट ${n}`, level: LVN[L], q }));
}
const left = { S: pools.S.filter(q => !used.has(q)).length, G: pools.G.filter(q => !used.has(q)).length };
console.log(report.join(' | ')); console.log('bank left unused', left, 'reused from mock01-19:', reused);
