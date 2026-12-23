import puppeteer from 'puppeteer-core'; import fs from 'fs';
const s = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
await p.goto('https://www.youtube.com/watch?v=2O1GzVRdlgc', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
const noAd = async () => { for (let i = 0; i < 90; i++) { const ad = await p.evaluate(() => { const sk = document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button'); if (sk) sk.click(); const v = document.querySelector('video'); if (document.querySelector('.ad-showing') && v) { v.muted = true; try { v.currentTime = v.duration - 0.2; } catch {} } return !!document.querySelector('.ad-showing'); }); if (!ad) return; await s(800); } };
await noAd(); await p.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.pause(); });
for (let i = 0; i < 88; i++) { const t = 5 + i * 40; await noAd();
  await p.evaluate((t) => { const v = document.querySelector('video'); v.pause(); v.currentTime = t; }, t); await s(1600); await noAd();
  const el = await p.$('video'); await el.screenshot({ path: `${OUT}/f${String(i).padStart(3, '0')}.png` }); }
await p.close(); b.disconnect(); console.log('done');
