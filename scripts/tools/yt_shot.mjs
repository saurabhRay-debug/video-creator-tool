// Screenshot + visible-text dump of the open Studio tab for a channel.
import puppeteer from 'puppeteer-core';
const [,, channelId, shot] = process.argv;
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 40000);
const p = (await b.pages()).filter(x => x.url().includes(`studio.youtube.com/channel/${channelId}`)).pop();
console.log(p.url());
await p.screenshot({ path: shot });
await b.disconnect(); process.exit(0);
