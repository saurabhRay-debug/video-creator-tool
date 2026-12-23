// node scripts/tools/edl_ad_end.mjs  (run inside an episode dir after edit.mjs) — owner 2026-11-27: the AD version ends on the app
// CTA: drop every cut after the last BLOCK cut, trim duration / music / sfx / text to it. Writes edl.json (the full one is kept as edl_full.json).
import fs from 'fs';
const E = JSON.parse(fs.readFileSync('edl.json', 'utf8'));
fs.writeFileSync('edl_full.json', JSON.stringify(E, null, 1));
const k = E.cuts.map((c) => c.id).lastIndexOf('BLOCK');
if (k < 0) { console.log('no BLOCK cut, unchanged'); process.exit(0); }
const end = E.cuts[k].t + E.cuts[k].len;
E.cuts = E.cuts.slice(0, k + 1);
E.duration = end;
E.music = (E.music || []).map((m) => ({ ...m, end: Math.min(m.end ?? end, end), talk: (m.talk || []).filter(([a]) => a < end) }));
E.sfx = (E.sfx || []).filter((s) => s.t < end);
E.text = (E.text || []).filter((x) => x.t < end);
fs.writeFileSync('edl.json', JSON.stringify(E, null, 1));
console.log('ad edl: ends on BLOCK at', end.toFixed(2), 's,', E.cuts.length, 'cuts');
