import { get, initialData, walk, viewsFromLabel } from './ytlib.mjs'; import fs from 'fs';
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const CH = ['Khan Global Studies','StudyIQ IAS','OnlyIAS Extended','PW OnlyIAS','Drishti IAS','Crazy GkTrick','Utkarsh Classes','Adda247 GK GS','ICS Coaching Centre Of','Ekku ka UPSC','Shikcha Path','PARMAR SSC','Rojgar LAB','SSC LAB','O2 IAS Academy','Sudarshan Gurjar Unaca','Geo All Day','Geo Study','Mapping with Harsh','Histographix','AI HISTORY','historyvideoai','Priya Jain','Niharika Choudhary','Parcham Classes','Mr Geo','Geo Motion','Kuldeep Singhania Shor','Nitish Rajput Shorts','Chahal Academy','Gk Study','The Vaishali book','UPSC Mentorship by Stu','Study vision','Learn with Ujjwal','IAS SAATHI','Omkar Sir Official','UP Exams Wallah','Juris Journal','Padh Lo Bhai','Selection महाकुंभ','Mr. Amit CSE','Study Round','AR Ka Gyan 2.0','Chamak Study','Factology','KK Create','Shekhar','Learn with Asheesh','Shivam grow study','Bharat Chronicles','AITIHAAZ','FactTechz','Utkarsh Classes'];
const R = (await import('fs')).readFileSync('ref/shorts.csv','utf8');
// crude csv parse via python output instead
const rows = JSON.parse(fs.readFileSync('ref_rows.json'));
const pick = {}; for (const r of rows) for (const c of CH) if (r.ch.startsWith(c) && !pick[c]) pick[c] = r.id;
const out = [];
async function browse(token){ const r = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false',{method:'POST',headers:{'Content-Type':'application/json','User-Agent':UA},body:JSON.stringify({context:{client:{clientName:'WEB',clientVersion:'2.20241120.01.00',hl:'en'}},continuation:token})}); return r.json(); }
function shorts(d, ch){ const a=[]; for (const s of walk(d,'shortsLockupViewModel')){ const t=s.accessibilityText||''; const m=t.match(/^(.*), ([\d.,]+\s*(?:thousand|million|billion|K|M|B)?) views/i); const ep=s.onTap?.innertubeCommand?.reelWatchEndpoint||{}; if(ep.videoId) a.push({ch,id:ep.videoId,title:m?m[1]:(s.overlayMetadata?.primaryText?.content||t),views:m?viewsFromLabel(m[2]):0}); } return a; }
for (const [c, vid] of Object.entries(pick)) {
  try {
    const o = await (await fetch('https://www.youtube.com/oembed?format=json&url=https://youtube.com/shorts/'+vid)).json();
    const base = o.author_url; const d = initialData(await get(base + '/shorts'));
    if (!d) { console.error('nodata', c); continue; }
    let tok = null;
    for (const chip of walk(d,'chipViewModel')) { if (/popular/i.test(chip.text||'')) tok = JSON.stringify(chip).match(/"token":"([^"]+)"/)?.[1]; }
    if (!tok) for (const chip of walk(d,'chipCloudChipRenderer')) { if (/popular/i.test(JSON.stringify(chip.text))) tok = chip.navigationEndpoint?.continuationCommand?.token; }
    let got = [];
    if (tok) { let j = await browse(tok); got = shorts(j, c); const nt = JSON.stringify(j).match(/"continuationCommand":\{"token":"([^"]+)"/g); if (nt) { const t2 = nt[nt.length-1].match(/"token":"([^"]+)"/)[1]; got = got.concat(shorts(await browse(t2), c)); } }
    else got = shorts(d, c);
    for (const g of got) g.url = base;
    out.push(...got); console.error(c, tok ? 'popular' : 'latest', got.length, got[0]?.views);
  } catch (e) { console.error('err', c, e.message); }
  await new Promise(r=>setTimeout(r,800));
}
fs.writeFileSync('chpop.json', JSON.stringify(out));
