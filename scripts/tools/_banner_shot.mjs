import puppeteer from 'puppeteer';
const [html,out]=process.argv.slice(2);
const b=await puppeteer.launch({headless:true,args:['--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:1080,height:360});await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,300));
await p.screenshot({path:out});await b.close();
