// On the open Studio upload dialog (already on the Visibility step with Schedule expanded),
// set date + time and press Schedule. Usage: node yt_schedule.mjs <channelId> "Dec 4, 2026" "12:15 PM" <shot.png> [--go]
import puppeteer from 'puppeteer-core';
const [,, channelId, date, time, shot] = process.argv;
const GO = process.argv.includes('--go');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 110000);
const p = (await b.pages()).find(x => x.url().includes(`studio.youtube.com/channel/${channelId}`));
const setInput = async (el, v) => {
  await el.focus();
  await p.evaluate(e => { e.select?.(); }, el);
  await p.evaluate((e, v) => { e.value = ''; document.execCommand('insertText', false, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, el, v);
  await p.keyboard.press('Enter');
};
// date
await p.evaluate(() => document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.click());
await sleep(1500);
const dIn = await p.evaluateHandle(() => [...document.querySelectorAll('ytcp-date-picker input, tp-yt-paper-dialog input')].find(e => e.offsetParent));
if (dIn && dIn.asElement()) { await setInput(dIn.asElement(), date); }
await sleep(1500);
// time
const tIn = await p.evaluateHandle(() => [...document.querySelectorAll('ytcp-uploads-dialog #time-of-day-container input, ytcp-uploads-dialog input')].find(e => e.offsetParent && /AM|PM|:/.test(e.value)));
await setInput(tIn.asElement(), time);
await sleep(1500);
await p.keyboard.press('Escape').catch(() => {});
const now = await p.evaluate(() => ({
  date: document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.innerText.trim(),
  time: [...document.querySelectorAll('ytcp-uploads-dialog input')].find(e => e.offsetParent && /AM|PM/.test(e.value))?.value,
  btn: document.querySelector('ytcp-uploads-dialog #done-button')?.innerText.trim(),
}));
console.log('SET', JSON.stringify(now));
await p.screenshot({ path: shot });
if (GO) {
  if (!now.date?.includes(date.split(',')[0]) || now.time !== time || now.btn !== 'Schedule') { console.log('MISMATCH, not scheduling'); await b.disconnect(); process.exit(3); }
  await p.evaluate(() => document.querySelector('ytcp-uploads-dialog #done-button')?.click());
  await sleep(6000);
  const link = await p.evaluate(() => [...document.querySelectorAll('a')].map(a => a.href).find(h => /youtu\.be\/|youtube\.com\/shorts\//.test(h)) || '');
  await p.screenshot({ path: shot.replace('.png', '_done.png') });
  console.log('SCHEDULED', link);
}
await b.disconnect(); process.exit(0);
