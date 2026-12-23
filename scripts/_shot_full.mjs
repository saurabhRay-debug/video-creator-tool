import puppeteer from 'puppeteer';
const T = process.argv.slice(2).map(Number);
const b = await puppeteer.launch({ headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); await p.setViewport({ width: 1600, height: 990 });
p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); }); p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto('http://localhost:8000/videos/lost-itihaas/ep1/full.html', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 2500));
for (const t of T) { await p.evaluate((t) => window.__seek(t), t); await new Promise((r) => setTimeout(r, 2200)); await p.screenshot({ path: `/tmp/fp_${t}.png`, clip: { x: 0, y: 0, width: 1600, height: 900 } }); }
await b.close();
