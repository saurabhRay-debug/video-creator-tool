// node shot34.mjs [name] [--test bgfile] — renders 3:4 app thumbnails (EN + HI) to out/<name>_<lang>.jpg
import { createRequire } from 'module'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer');
const T = {
  sambhaji:    { en: ['After Sambhaji,', 'Marathas?'], hi: ['संभाजी के बाद', 'मराठे?'] },
  pm:          { en: ["Tashkent's", 'Mystery Night'], hi: ['ताशकंद की', 'रहस्यमयी रात'] },
  ashoka:      { en: ['Why Ashoka', 'Quit War?'], hi: ['अशोक ने', 'युद्ध छोड़ा?'] },
  jinnah:      { en: ['Jinnah vs', 'INDIA Name'], hi: ['जिन्ना vs', 'INDIA नाम'] },
  jallianwala: { en: ['Jallianwala Bagh', 'Massacre'], hi: ['जलियांवाला बाग', 'हत्याकांड'], opt: { sy: 0 } },
  pms:         { en: ['All Indian', 'Prime Ministers'], hi: ['भारत के सारे', 'प्रधानमंत्री'], opt: { figs: [{ n: 'nehru', x: 250, y: 560, f: 300 }, { n: 'modi', x: 830, y: 560, f: 300 }], arrow: { x1: 430, x2: 650, y: 470 }, chips: [{ x: 250, y: 880, t: '1947' }, { x: 830, y: 880, t: { en: 'Today', hi: 'आज' } }] } },
};
const [only, flag, tbg] = process.argv.slice(2); fs.mkdirSync('out', { recursive: true });
const b = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files'] });
for (const [n, t] of Object.entries(T)) { if (only && n !== only) continue;
  for (const lang of ['en', 'hi']) {
    const cfg = { bg: flag === '--test' ? tbg : `bg/${n}.png`, lang, l1: t[lang][0], l2: '', l3: t[lang][1], ...(t.opt || {}) };
    const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1440 });
    await p.goto('file://' + process.cwd() + '/thumb34.html?cfg=' + encodeURIComponent(JSON.stringify(cfg)), { waitUntil: 'networkidle0' });
    await p.waitForFunction('window.DONE', { timeout: 30000 });
    await (await p.$('canvas')).screenshot({ path: `out/${n}_${lang}.jpg`, type: 'jpeg', quality: 92 }); await p.close(); console.log(n, lang);
  } }
await b.close();
