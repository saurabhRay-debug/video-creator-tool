// Connects to the flow-active Chrome and reports the Flow tab: url, title, logged in or not, plus a screenshot.
import puppeteer from 'puppeteer';
const out = process.argv[2] || 'flow_status.png';
const b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${process.env.FLOW_PORT || 9333}`, defaultViewport: null });
const pages = await b.pages();
const p = pages.find(x => /flow\.google|labs\.google/.test(x.url())) || pages[0];
await p.screenshot({ path: out });
const info = await p.evaluate(() => ({
  url: location.href, title: document.title,
  signIn: [...document.querySelectorAll('a,button')].some(e => /sign in|log in/i.test(e.textContent || '')),
  buttons: [...document.querySelectorAll('button,[role=button]')].map(e => (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40)).filter(Boolean).slice(0, 40),
}));
console.log(JSON.stringify(info, null, 1));
b.disconnect();
