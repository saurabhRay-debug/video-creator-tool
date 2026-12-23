// node scripts/tools/_bimg_tmp.mjs "<query>" — lists the first full-size image URLs from Bing Images (9333 Chrome).
import puppeteer from 'puppeteer-core';
const [q] = process.argv.slice(2); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null }); const p = await b.newPage();
await p.goto('https://www.bing.com/images/search?q=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded' }); await sleep(3000);
const r = await p.evaluate(() => [...document.querySelectorAll('a.iusc')].slice(0, 8).map((a) => { try { const m = JSON.parse(a.getAttribute('m')); return [m.murl, m.t]; } catch { return null; } }).filter(Boolean));
console.log(JSON.stringify(r, null, 0)); await p.close(); b.disconnect();
