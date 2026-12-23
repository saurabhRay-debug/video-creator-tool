// node scripts/cut_windows.cjs videos/<series>/epN: prints each cutaway's a..b window (seconds) from video.js CUTS
const fs = require('fs'), dir = process.argv[2];
const beats = JSON.parse(fs.readFileSync(dir + '/beats.json')), w = JSON.parse(fs.readFileSync(dir + '/words.json')).words;
let wi = 0; const idx = beats.map((b) => { const n = b.text.split(/\s+/).filter(Boolean).length; const r = [wi, n]; wi += n; return r; });
const A = (beat, sub, nth = 1) => { const [w0, n] = idx[beat - 1]; let seen = 0; for (let j = w0; j < w0 + n; j++) if (w[j].word.includes(sub) && ++seen === nth) return w[j].start; };
const B = (i) => beats[i - 1];
const src = fs.readFileSync(dir + '/video.js', 'utf8');
for (const m of src.matchAll(/\{ id: '(\w+)', src: 'M', a: (.+?), b: (.+?), s0/g)) console.log(m[1], eval(m[2]).toFixed(2), eval(m[3]).toFixed(2));
