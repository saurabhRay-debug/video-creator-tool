// node scripts/tools/_igprof_tmp.mjs <username> <out.json> — profile header + reels grid (href, views) via 9333 Chrome
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [u, out] = process.argv.slice(2); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null }); const p = await b.newPage();
await p.setViewport({ width: 1300, height: 1000 });
await p.goto(`https://www.instagram.com/${u}/`, { waitUntil: 'domcontentloaded' }); await sleep(5000);
const head = await p.evaluate(() => ({ title: document.title, desc: document.querySelector('meta[name=description]')?.content, header: document.querySelector('header')?.innerText }));
await p.screenshot({ path: out.replace('.json', '_profile.png') });
await p.goto(`https://www.instagram.com/${u}/reels/`, { waitUntil: 'domcontentloaded' }); await sleep(5000);
const seen = new Map();
for (let i = 0; i < 14; i++) {
  const items = await p.evaluate(() => [...document.querySelectorAll('a[href*="/reel/"]')].map((a) => ({ href: a.getAttribute('href'), text: a.innerText.replace(/\n/g, ' | '), img: a.querySelector('img')?.alt || '' , bg: (a.querySelector('[style*="background-image"]')?.style.backgroundImage||'').slice(5,-2)})));
  items.forEach((x) => seen.set(x.href, x)); await p.evaluate(() => window.scrollBy(0, 1800)); await sleep(1800);
}
await p.screenshot({ path: out.replace('.json', '_reels.png') });
fs.writeFileSync(out, JSON.stringify({ head, reels: [...seen.values()] }, null, 1)); console.log('reels', seen.size); await p.close(); b.disconnect();
