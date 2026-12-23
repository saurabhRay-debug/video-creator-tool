import puppeteer from 'puppeteer';
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 600, height: 1300 });
await p.goto('http://127.0.0.1:8000/videos/kahani-ai-assignment/ui.html', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'img/ui_chrome.png', omitBackground: true }); await b.close(); console.log('ui ok');
