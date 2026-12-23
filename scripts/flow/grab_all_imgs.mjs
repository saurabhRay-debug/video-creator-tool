// node scripts/flow/grab_all_imgs.mjs <outDir> — saves every finished image tile in the current Flow grid as img_<n>.jpg (grid order). Identify by eye.
import { flowPage } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const out = path.resolve(process.argv[2]); fs.mkdirSync(out, { recursive: true });
const { browser, page } = await flowPage();
const { cookies } = await (await page.createCDPSession()).send('Network.getAllCookies');
const ck = (u) => { const h = new URL(u).hostname; return cookies.filter((c) => h.endsWith(c.domain.replace(/^\./, ''))).map((c) => `${c.name}=${c.value}`).join('; '); };
const srcs = await page.evaluate(() => [...document.querySelectorAll('img')].filter(i => i.naturalWidth > 200 && i.offsetParent).map(i => i.currentSrc || i.src));
let n = 0; for (const s of [...new Set(srcs)]) { const r = await fetch(s, { headers: { cookie: ck(s) } }); if (!r.ok) { console.log('fail', r.status); continue; } fs.writeFileSync(path.join(out, `img_${n++}.jpg`), Buffer.from(await r.arrayBuffer())); }
console.log('saved', n); browser.disconnect(); process.exit(0);
