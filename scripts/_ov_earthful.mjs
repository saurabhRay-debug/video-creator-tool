// node render_ov.mjs [t1,t2,...] (run as a copy in scripts/, cwd = this folder, server :8000) → out/ov/%04d.png (all frames) or qa/ov_<t>.png (stills)
import puppeteer from 'puppeteer'; import fs from 'fs';
const V = JSON.parse(fs.readFileSync('vo/tight.json')), S = JSON.parse(fs.readFileSync('out/shots.json')), FPS = 30;
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.goto('http://127.0.0.1:8000/videos/earthful-assignment/overlay.html'); await p.evaluate(() => document.fonts.ready);
await p.evaluate((v, s) => window.setup(v, s), V, S); await p.evaluate(() => document.fonts.ready);
fs.mkdirSync('out/ov', { recursive: true });
const N = Math.round(S.END * FPS), list = only ? only.map((t) => Math.round(t * FPS)) : [...Array(N).keys()];
for (const f of list) { await p.evaluate((t) => window.frame(t), f / FPS); await p.screenshot({ path: only ? `qa/ov_${(f / FPS).toFixed(2)}.png` : `out/ov/${String(f).padStart(4, '0')}.png`, omitBackground: true }); }
await b.close(); console.log(list.length, 'frames');
