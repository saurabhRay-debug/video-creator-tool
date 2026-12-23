// usage: node dups.mjs mockNN.json  -> lists items in this file that repeat a question from any LOWER-numbered test (mock01..mockNN-1)
import fs from 'fs';import path from 'path';
const f=process.argv[2];const dir=path.dirname(path.resolve(f));const me=+path.basename(f).match(/\d+/)[0];
const norm=s=>s.replace(/[^ऀ-ॿa-zA-Z0-9]/g,'');
const k1=q=>norm(q[2])+'|'+[...q[3]].map(norm).sort().join('|');
const k2=q=>norm(q[3][q[4]])+'|'+norm(q[2]).replace(/[^ऀ-ॿ]/g,'').slice(0,20);
const k3=q=>{const n=norm(q[2]);return n.length>=34?q[0]+'|'+n.slice(0,40):'x'+Math.random()};
const seen=new Map();
for(const g of fs.readdirSync(dir).filter(x=>/^mock\d+\.json$/.test(x))){const n=+g.match(/\d+/)[0];if(n>=me)continue;
 try{JSON.parse(fs.readFileSync(path.join(dir,g),'utf8')).q.forEach((q,i)=>{for(const k of [k1(q),k2(q),k3(q)])if(!seen.has(k))seen.set(k,`mock${String(n).padStart(2,'0')} #${i+1}`)})}catch(e){}}
const d=JSON.parse(fs.readFileSync(f,'utf8'));const hits=[];const own=new Map();
d.q.forEach((q,i)=>{const ks=[k1(q),k2(q),k3(q)];const h=ks.map(k=>seen.get(k)||own.get(k)).find(Boolean);if(h)hits.push(`#${i+1} [${q[0]} · ${q[1]}] repeats ${h}: ${q[2].replace(/\n/g,' ').slice(0,70)}`);ks.forEach(k=>own.has(k)||own.set(k,`this file #${i+1}`))});
console.log(hits.length?`${hits.length} DUPLICATES (replace each with a new, different question; keep section and position):\n`+hits.join('\n'):'NO DUPLICATES');
process.exit(hits.length?1:0);
