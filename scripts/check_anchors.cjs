// node scripts/check_anchors.cjs videos/<series>/epN: checks every A(beat,'word',nth) in video.js and every sfx word.
const fs = require('fs'), dir = process.argv[2];
const beats = JSON.parse(fs.readFileSync(dir + '/beats.json')), w = JSON.parse(fs.readFileSync(dir + '/words.json')).words;
let wi = 0; const idx = beats.map((b) => { const n = b.text.split(/\s+/).filter(Boolean).length; const r = [wi, n]; wi += n; return r; });
const find = (beat, sub, nth = 1) => { const [w0, n] = idx[beat - 1]; let seen = 0; for (let j = w0; j < w0 + n; j++) if (w[j].word.includes(sub) && ++seen === nth) return j; return -1; };
const src = fs.readFileSync(dir + '/video.js', 'utf8'); let bad = 0, n = 0;
for (const m of src.matchAll(/A\((\d+),\s*'([^']+)'(?:,\s*(\d+))?\)/g)) { n++; if (find(+m[1], m[2], +(m[3] || 1)) < 0) { bad++; console.log('MISSING video.js', m[0]); } }
for (const s of JSON.parse(fs.readFileSync(dir + '/sfx_plan.json'))) if (s.word) { n++; if (find(s.beat, s.word, s.nth || 1) < 0) { bad++; console.log('MISSING sfx', JSON.stringify(s)); } }
console.log(dir, n, 'anchors,', bad, 'missing');
