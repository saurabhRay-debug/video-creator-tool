import { createRequire } from 'module'; const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer');
const [,, html, out] = process.argv;
const b = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files', '--force-device-scale-factor=1'] });
const p = await b.newPage(); await p.setViewport({ width: 2560, height: 1440 });
await p.goto('file://' + html); await p.waitForFunction('window.DONE', { timeout: 30000 });
const el = await p.$('canvas'); await el.screenshot({ path: out });
await b.close();
