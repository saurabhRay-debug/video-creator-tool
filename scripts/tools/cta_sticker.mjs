// node scripts/tools/cta_sticker.mjs → assets/cta_ref/install_now.png (white pill "Install Now 👇", copy of ref Dc_7aXQADUv sticker, 1080-scale)
import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 200, deviceScaleFactor: 1 });
await p.setContent(`<html><body style="margin:0;background:transparent"><div id=s style="display:inline-flex;align-items:center;gap:6px;background:#fff;border-radius:16px;padding:6px 22px 8px;font:italic 900 62px/1 'Arial Black','Helvetica Neue',Arial,sans-serif;color:#000;letter-spacing:-1px;box-shadow:0 2px 6px rgba(0,0,0,.25);margin:8px">Install Now <span style="font-style:normal;font-size:54px">👇</span></div></body></html>`);
const el = await p.$('#s'); await el.screenshot({ path: 'assets/cta_ref/install_now.png', omitBackground: true });
await p.close(); b.disconnect(); console.log('ok');
