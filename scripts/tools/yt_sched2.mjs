// Fix schedule on the open dialog: pick a day in the open calendar, then set the time input.
// Usage: node yt_sched2.mjs <channelId> <day> "<time>" <shot> [--go]
import puppeteer from 'puppeteer-core';
const [,, channelId, day, time, shot] = process.argv; const GO = process.argv.includes('--go');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 100000);
const p = (await b.pages()).filter(x => x.url().includes(`studio.youtube.com/channel/${channelId}`)).pop();
const cal = await p.evaluate(() => !![...document.querySelectorAll('ytcp-scrollable-calendar, ytcp-date-picker')].find(e => e.offsetParent));
if (!cal) { await p.evaluate(() => document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.click()); await sleep(1500); }
const r = await p.evaluate(d => {
  const cells = [...document.querySelectorAll('.calendar-day, [class*=calendar-day]')].filter(e => e.offsetParent && e.innerText.trim() === d && !/disabled/.test(e.className));
  if (!cells.length) return 'no cell';
  cells[0].click(); return 'clicked ' + cells[0].className;
}, day);
console.log('day', r); await sleep(1500);
const ti = await p.evaluateHandle(() => document.querySelector('ytcp-uploads-dialog #time-of-day-container input') || [...document.querySelectorAll('ytcp-uploads-dialog ytcp-form-input-container input, ytcp-uploads-dialog input')].filter(e => e.offsetParent).pop());
const el = ti.asElement();
await el.click({ clickCount: 3 }).catch(() => {});
await p.evaluate((e, v) => { e.focus(); e.select(); document.execCommand('insertText', false, v); }, el, time);
await p.keyboard.press('Enter'); await sleep(1500);
const now = await p.evaluate(() => ({
  date: document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.innerText.trim(),
  inputs: [...document.querySelectorAll('ytcp-uploads-dialog input')].filter(e => e.offsetParent).map(e => e.value),
  btn: document.querySelector('ytcp-uploads-dialog #done-button')?.innerText.trim(),
}));
console.log('NOW', JSON.stringify(now));
await p.screenshot({ path: shot });
if (GO) {
  const norm = s => s.replace(/\s+/g, ' ').trim(); if (!now.inputs.map(norm).includes(norm(time)) || norm(now.btn) !== 'Schedule') { console.log('MISMATCH'); await b.disconnect(); process.exit(3); }
  await p.evaluate(() => document.querySelector('ytcp-uploads-dialog #done-button')?.click());
  await sleep(7000);
  const link = await p.evaluate(() => [...document.querySelectorAll('a')].map(a => a.href).find(h => /youtu\.be\/|youtube\.com\/shorts\//.test(h)) || '');
  await p.screenshot({ path: shot.replace('.png', '_done.png') });
  console.log('SCHEDULED', link);
}
await b.disconnect(); process.exit(0);
