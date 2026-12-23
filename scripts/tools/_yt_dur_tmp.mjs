import puppeteer from 'puppeteer-core';
const s = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
await p.goto('https://www.youtube.com/watch?v=2O1GzVRdlgc', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
for (let i = 0; i < 90; i++) { const ad = await p.evaluate(() => { const sk = document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button'); if (sk) sk.click(); const v = document.querySelector('video'); if (document.querySelector('.ad-showing') && v) { v.muted = true; try { v.currentTime = v.duration - 0.2; } catch {} } return !!document.querySelector('.ad-showing'); }); if (!ad) break; await s(1000); }
await s(2000);
console.log(await p.evaluate(() => JSON.stringify({ d: document.querySelector('video')?.duration, td: document.querySelector('.ytp-time-duration')?.innerText, ad: !!document.querySelector('.ad-showing') })));
await p.close(); b.disconnect();
