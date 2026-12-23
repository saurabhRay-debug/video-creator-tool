// Fix the title on the open Studio upload dialog, then (with --publish) set Public and publish.
// Usage: node scripts/tools/yt_fix_title.mjs <meta.json> [--publish]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const M = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PUBLISH = process.argv.includes('--publish');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 280000);
const p = (await b.pages()).filter(x => x.url().includes(`studio.youtube.com/channel/${M.channelId}`)).pop();

await p.keyboard.press('Escape'); await sleep(500);
const boxes = await p.$$('#textbox[contenteditable=true]');
await boxes[0].focus();
await p.evaluate(el => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, boxes[0]);
await p.keyboard.press('Backspace'); await sleep(300);
await p.evaluate(t => document.execCommand('insertText', false, t), M.title);
await sleep(800); await p.keyboard.press('Escape');
const title = await p.evaluate(el => el.innerText, boxes[0]);
console.log('TITLE NOW:', title);
if (title.trim() !== M.title.trim()) { console.log('TITLE MISMATCH, stop'); await b.disconnect(); process.exit(3); }
await p.evaluate(() => document.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]')?.click());
await sleep(1000);
if (!PUBLISH) { await p.screenshot({ path: M.shot }); await b.disconnect(); process.exit(0); }
for (let i = 0; i < 3; i++) { await p.click('#next-button'); await sleep(3000); }
await p.evaluate(() => document.querySelector('tp-yt-paper-radio-button[name="PUBLIC"]')?.click());
await sleep(2000);
for (let i = 0; i < 80; i++) {
  const dis = await p.evaluate(() => document.querySelector('#done-button')?.hasAttribute('disabled'));
  if (dis === false) break; await sleep(3000);
}
const link = await p.evaluate(() => [...document.querySelectorAll('a')].map(a => a.href).find(h => /youtu\.be|youtube\.com\/shorts/.test(h)) || '');
await p.screenshot({ path: M.shot.replace('.png', '_pre.png') });
await p.click('#done-button'); await sleep(8000);
await p.screenshot({ path: M.shot.replace('.png', '_done.png') });
console.log('PUBLISHED', link);
await b.disconnect(); process.exit(0);
