// node scripts/_shot_pu.mjs <page.html> t1 t2 … — screenshots the Past Unseen preview stage at those wall times → /tmp/pus_<page>_<t>.png
import puppeteer from 'puppeteer';
const [pg, ...T] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage(); await p.setViewport({ width: 1100, height: 700 });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(`http://localhost:8000/videos/past-unseen/ep1/${pg}`); await new Promise((r) => setTimeout(r, 5000));
for (const t of T.map(Number)) { await p.evaluate((t) => window.__seek(t), t); await new Promise((r) => setTimeout(r, 2500)); await (await p.$('#stage')).screenshot({ path: `/tmp/pus_${pg.split('.')[0]}_${t}.png` });
  console.log(pg, t, await p.evaluate(() => document.getElementById('info').textContent)); }
console.log('errors', errs.length ? errs : 'none'); await b.close();
