import { createRequire } from 'module'; const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer');
const [,, cfgFile, out] = process.argv; const cfg = (await import('fs')).readFileSync(cfgFile, 'utf8');
const b = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 });
await p.goto('file://' + process.cwd() + '/thumb.html?cfg=' + encodeURIComponent(cfg)); await p.waitForFunction('window.DONE', { timeout: 30000 });
await (await p.$('canvas')).screenshot({ path: out, type: 'jpeg', quality: 92 }); await b.close();
