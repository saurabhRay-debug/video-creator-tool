// Go to the Visibility step of the open Studio upload dialog, open "Schedule", dump the controls and take a screenshot.
import puppeteer from 'puppeteer-core';
const [,, channelId, shot] = process.argv;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 110000);
const p = (await b.pages()).filter(x => x.url().includes(`studio.youtube.com/channel/${channelId}`)).pop();
for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector('#next-button')?.click()); await sleep(2500); }
await p.evaluate(() => document.querySelector('#second-container-expand-button')?.click());
await sleep(2000);
const info = await p.evaluate(() => {
  const d = document.querySelector('ytcp-uploads-dialog');
  const pick = sel => [...d.querySelectorAll(sel)].filter(e => e.offsetParent).map(e => `${e.tagName} id=${e.id} name=${e.getAttribute('name') || ''} :: ${(e.innerText || e.value || '').trim().slice(0, 60)}`);
  return [...pick('#datepicker-trigger, ytcp-text-dropdown-trigger, input, tp-yt-paper-radio-button, #second-container-expand-button, #done-button')].join('\n');
});
console.log(info);
await p.screenshot({ path: shot });
await b.disconnect(); process.exit(0);
