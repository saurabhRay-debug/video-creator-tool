// Upload one Short to a YouTube channel through Studio in the debug Chrome (port 9333).
// Usage: node scripts/tools/yt_upload_short.mjs <meta.json> [--publish]
// meta.json: {channelId, file, title, description, shot}
// Without --publish it stops on the details page after filling it and saves a screenshot.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const M = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PUBLISH = process.argv.includes('--publish');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 280000);
const p = await b.newPage();
await p.goto(`https://studio.youtube.com/channel/${M.channelId}/videos/upload?d=ud`, { waitUntil: 'domcontentloaded' }).catch(() => {});
await sleep(10000);
const inp = await p.$('input[type=file]');
if (!inp) { console.log('NO FILE INPUT'); await p.screenshot({ path: M.shot }); process.exit(2); }
await inp.uploadFile(M.file);
await p.waitForSelector('#textbox[contenteditable=true]', { timeout: 60000 });
await sleep(4000);
const boxes = await p.$$('#textbox[contenteditable=true]');
await boxes[0].click(); await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta');
await p.keyboard.press('Backspace'); await p.keyboard.type(M.title);
await boxes[1].click(); await p.keyboard.type(M.description);
await p.evaluate(() => document.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]')?.click());
await sleep(1500);
await p.screenshot({ path: M.shot });
if (!PUBLISH) { console.log('FILLED, not published. url:', p.url()); await b.disconnect(); process.exit(0); }
for (let i = 0; i < 3; i++) { await p.click('#next-button'); await sleep(2500); }
await p.evaluate(() => document.querySelector('tp-yt-paper-radio-button[name="PUBLIC"]')?.click());
await sleep(1500);
// wait for processing/checks enough that the Publish button is enabled
for (let i = 0; i < 60; i++) {
  const dis = await p.evaluate(() => document.querySelector('#done-button')?.hasAttribute('disabled'));
  if (dis === false) break; await sleep(3000);
}
const link = await p.evaluate(() => document.querySelector('a.style-scope.ytcp-video-info, .video-url-fadeable a')?.href || '');
await p.click('#done-button'); await sleep(8000);
await p.screenshot({ path: M.shot.replace('.png', '_done.png') });
console.log('PUBLISHED', link);
await b.disconnect(); process.exit(0);
