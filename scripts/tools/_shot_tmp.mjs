import puppeteer from 'puppeteer-core';
const [url, out, w, h] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null }); const p = await b.newPage();
await p.setViewport({ width: +w, height: +h }); await p.goto(url, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 500));
await p.screenshot({ path: out, type: 'jpeg', quality: 95 }); await p.close(); b.disconnect();
