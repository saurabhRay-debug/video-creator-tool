// node make_heads.mjs (preview server on :8000) → out/head/H0–H2.png: ref-style top headline (yellow / pink, black outline), centre y 470 (top 30% empty in the clips)
import puppeteer from 'puppeteer'; import fs from 'fs';
const H = [
  '<span class="p">SSC GD 2027</span><br><span class="p">Clear करने के</span><br><span class="y">2 GOLDEN RULES 🔥</span>',
  '<span class="y">1. Syllabus समझो ✅</span>',
  '<span class="y">2. मोटी किताबें छोड़ो 📚</span>',
];
fs.mkdirSync('out/head', { recursive: true });
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.goto('http://127.0.0.1:8000/videos/ssc-gd-rules-app/ep1/head.html'); await p.evaluate(() => document.fonts.ready);
for (const [i, h] of H.entries()) { await p.evaluate((t) => { document.getElementById('h').innerHTML = t; }, h); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `out/head/H${i}.png`, omitBackground: true }); }
await b.close(); console.log(H.length, 'heads');
