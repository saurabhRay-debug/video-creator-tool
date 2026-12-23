import puppeteer from 'puppeteer';
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 794, height: 1123 });
await p.goto('http://127.0.0.1:8000/videos/kahani-ai-assignment/doc.html', { waitUntil: 'networkidle0' }); await p.screenshot({ path: 'qa/doc1.png' }); await b.close();
