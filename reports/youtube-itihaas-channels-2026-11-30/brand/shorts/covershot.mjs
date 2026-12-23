// usage (run in this folder): node covershot.mjs '<cfg json>' out.jpg
import { createRequire } from 'module';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer');
const [,, cfg, out] = process.argv;
const b = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.goto('file://' + process.cwd() + '/cover.html?cfg=' + encodeURIComponent(cfg));
await p.waitForFunction('window.DONE', { timeout: 30000 });
await (await p.$('canvas')).screenshot({ path: out, type: 'jpeg', quality: 92 }); await b.close();
