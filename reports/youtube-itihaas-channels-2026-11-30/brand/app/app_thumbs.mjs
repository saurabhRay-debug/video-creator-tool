// node app_thumbs.mjs [name] — renders the simple app thumbnails (EN + HI) into out/
import { createRequire } from 'module'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer');
const P = { w: 1080, h: 1920 }, L = { w: 1280, h: 720, pos: 'left' };
const T = {
  sambhaji: { ...P, bg: 'bg/f_sambhaji.jpg', en: ['AFTER SAMBHAJI', 'WHAT HAPPENED?'], hi: ['संभाजी के बाद', 'क्या हुआ?'] },
  pm:       { ...P, bg: 'bg/f_pm.jpg', en: ['WENT TO TASHKENT', 'NEVER CAME BACK'], hi: ['ताशकंद गए', 'लौटे ही नहीं'] },
  ashoka:   { ...P, bg: 'bg/f_ashoka.jpg', en: ['ONE WAR', 'CHANGED ASHOKA'], hi: ['एक जंग ने', 'अशोक को बदला'] },
  jinnah:   { ...P, bg: 'bg/f_jinnah.jpg', y: .78, en: ['WHY JINNAH HATED', 'THE NAME INDIA'], hi: ['जिन्ना को INDIA', 'नाम से दिक़्क़त?'] },
  jallianwala: { ...P, bg: 'bg/f_jb.jpg', en: ['10 MINUTES', '1650 BULLETS'], hi: ['10 मिनट', '1650 गोलियाँ'] },
  pms:      { ...P, bg: 'bg/f_pms.jpg', en: ['ALL PRIME MINISTERS', 'OF INDIA'], hi: ['भारत के', 'सारे प्रधानमंत्री'] },
  kohinoor: { ...L, bg: 'bg/kohinoor.png', en: ["KOHINOOR'S", 'CURSE'], hi: ['कोहिनूर का', 'शाप'] },
  sardi:    { ...L, bg: 'bg/sardi.png', y: .2, en: ['NO QUILT IN 1920', 'HOW DID THEY SLEEP?'], hi: ['100 साल पहले', 'रज़ाई नहीं थी!'] },
};
const only = process.argv[2]; fs.mkdirSync('out', { recursive: true });
const b = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files'] });
for (const [n, t] of Object.entries(T)) { if (only && n !== only) continue;
  for (const lang of ['en', 'hi']) {
    const cfg = { ...t, lang, l1: t[lang][0], l2: t[lang][1] }; delete cfg.en; delete cfg.hi;
    const p = await b.newPage(); await p.setViewport({ width: t.w, height: t.h });
    await p.goto('file://' + process.cwd() + '/simple_thumb.html?cfg=' + encodeURIComponent(JSON.stringify(cfg)));
    await p.waitForFunction('window.DONE', { timeout: 30000 });
    await (await p.$('canvas')).screenshot({ path: `out/${n}_${lang}.jpg`, type: 'jpeg', quality: 92 }); await p.close(); console.log(n, lang);
  } }
await b.close();
