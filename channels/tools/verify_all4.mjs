import { createRequire } from 'module'; const p = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const b = await p.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null }); const pg = (await b.pages()).find(x => x.url().includes('1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w'));
const fs0 = await import('fs'); const exp = { ...JSON.parse(fs0.readFileSync('long_final.json')), ...JSON.parse(fs0.readFileSync('shorts_v5.json')) };
for (const n of ['Long Channel 1 · Past Unseen', 'Long Channel 2 · Lost Itihaas', 'Shorts IG-1 · इतिहास', 'Shorts IG-2 · ज्ञान-रहस्य', 'YouTube Shorts · 2 a day']) {
  const t = await pg.evaluate(async n => { const r = await fetch('https://docs.google.com/spreadsheets/d/1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w/gviz/tq?tqx=out:json&headers=0&range=A1:CZ400&sheet=' + encodeURIComponent(n)); return r.text(); }, n);
  const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); const rows = j.table.rows.map(r => (r.c || []).map(c => c ? (c.v ?? '') : ''));
  const stray = []; rows.forEach((r, i) => r.forEach((v, c) => { if (/^(A3|O3|A33|I3|H3|A2|A1|C3)$/i.test(String(v).trim())) stray.push(`${i + 1}:${c}`); if (c > 46 && String(v).trim()) stray.push(`beyond ${i + 1}:${c}`); }));
  let mism = 0; if (exp[n]) exp[n].forEach((e, i) => { const r = rows[i + 2] || []; if (String(r[14]).trim() !== String(e[14]).trim() || String(r[7]) !== String(e[7]) || String(r[0]) !== String(e[0])) mism++; });
  console.log(n, '| rows', rows.filter(r => r.some(v => String(v).trim())).length, '| stray', stray.slice(0, 5), exp[n] ? '| mismatches vs plan ' + mism : '');
}
b.disconnect();
