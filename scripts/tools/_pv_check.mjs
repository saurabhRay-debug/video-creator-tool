import puppeteer from 'puppeteer';
const b = await puppeteer.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.setViewport({ width: 600, height: 1000 });
await p.goto('http://localhost:8000/videos/chaiwale-ki-beti/ep1/preview.html', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
await p.click('#play'); await new Promise((r) => setTimeout(r, 6000));
const st = await p.evaluate(() => ({ pos: document.getElementById('info').textContent, vis: [...document.querySelectorAll('video')].filter((v) => +v.style.opacity > 0).length, playing: [...document.querySelectorAll('video')].filter((v) => !v.paused).length }));
console.log(JSON.stringify(st), 'errors:', errs.slice(0, 5)); await b.close();
