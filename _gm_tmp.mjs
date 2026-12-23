import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({browserURL:'http://localhost:9333', defaultViewport:null});
const p = await b.newPage();
await p.goto('https://mail.google.com/mail/u/0/#search/youtube+invited', {waitUntil:'networkidle2', timeout:60000}).catch(()=>{});
await new Promise(r=>setTimeout(r,6000));
const acct = await p.evaluate(()=>document.title);
const rows = await p.evaluate(()=>[...document.querySelectorAll('tr.zA')].slice(0,15).map(r=>r.innerText.replace(/\s+/g,' ').slice(0,200)));
console.log(acct); console.log(rows.join('\n'));
