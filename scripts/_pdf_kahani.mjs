import puppeteer from 'puppeteer';
const b = await puppeteer.launch({ headless: 'new' }); const p = await b.newPage();
await p.goto('http://127.0.0.1:8000/videos/kahani-ai-assignment/doc.html', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: process.argv[2], format: 'A4', printBackground: true, margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' } }); await b.close(); console.log('pdf ok');
