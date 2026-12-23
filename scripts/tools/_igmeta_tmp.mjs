// node scripts/tools/_igmeta_tmp.mjs <in.json> <out.json> — og meta (caption, likes, comments, date) for each reel in profile.json
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [inp, out] = process.argv.slice(2); const d = JSON.parse(fs.readFileSync(inp)); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null }); const p = await b.newPage();
for (const r of d.reels) {
  await p.goto('https://www.instagram.com' + r.href, { waitUntil: 'domcontentloaded' }); await sleep(3500);
  Object.assign(r, await p.evaluate(() => ({ og: document.querySelector('meta[property="og:description"]')?.content || document.querySelector('meta[name=description]')?.content, ogt: document.querySelector('meta[property="og:title"]')?.content, time: document.querySelector('time')?.getAttribute('datetime') })));
  console.log(r.href, r.text, '|', (r.og || '').slice(0, 300).replace(/\n/g, ' '), '|', r.time);
}
fs.writeFileSync(out, JSON.stringify(d, null, 1)); await p.close(); b.disconnect();
