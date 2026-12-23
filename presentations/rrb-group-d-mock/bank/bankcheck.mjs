// usage: node bankcheck.mjs s01.json  -> checks format + duplicates vs tests/mock01-19 and lower-numbered bank files
import fs from 'fs';import path from 'path';
const f=path.resolve(process.argv[2]);const dir=path.dirname(f);const tdir=path.join(dir,'..','tests');
const name=path.basename(f);const myKind=name[0],myNum=+name.match(/\d+/)[0];
const norm=s=>String(s).replace(/[^ऀ-ॿa-zA-Z0-9]/g,'');
const k1=q=>norm(q[2])+'|'+[...q[3]].map(norm).sort().join('|');
const k2=q=>norm(q[3][q[4]])+'|'+norm(q[2]).replace(/[^ऀ-ॿ]/g,'').slice(0,20);
const k3=q=>{const n=norm(q[2]);return n.length>=34?q[0]+'|'+n.slice(0,40):null};
const keys=q=>[k1(q),k2(q),k3(q)].filter(Boolean);
const seen=new Map();const add=(q,src)=>keys(q).forEach(k=>seen.has(k)||seen.set(k,src));
for(const g of fs.readdirSync(tdir).filter(x=>/^mock\d+\.json$/.test(x))){try{JSON.parse(fs.readFileSync(path.join(tdir,g))).q.forEach((q,i)=>{if(q[0]==='S'||q[0]==='G')add(q,g+' #'+(i+1))})}catch(e){}}
for(const g of fs.readdirSync(dir).filter(x=>/^[sg]\d+\.json$/.test(x))){const k=g[0],n=+g.match(/\d+/)[0];if(g===name||(k===myKind&&n>myNum)||(k>myKind))continue;try{JSON.parse(fs.readFileSync(path.join(dir,g))).forEach((q,i)=>add(q,g+' #'+(i+1)))}catch(e){}}
let d;try{d=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log('FAIL invalid JSON: '+e.message);process.exit(1)}
const err=[],dup=[];const own=new Map();const sec=myKind==='s'?'S':'G';const lv={e:0,m:0,h:0};
if(!Array.isArray(d))err.push('top level must be an array');
(d||[]).forEach((q,i)=>{const [s,t,qt,o,a,e,l]=q;
 if(s!==sec)err.push(`#${i+1} section must be "${sec}"`);
 if(!t||typeof qt!=='string'||qt.length<8)err.push(`#${i+1} topic/question`);
 if(!Array.isArray(o)||o.length!==4||o.some(x=>typeof x!=='string'||!x)||new Set(o).size!==4)err.push(`#${i+1} need 4 distinct options`);
 if(![0,1,2,3].includes(a))err.push(`#${i+1} answer 0-3`);
 if(typeof e!=='string'||e.length<8)err.push(`#${i+1} explanation`);
 if(!(l in lv))err.push(`#${i+1} level must be e/m/h`);else lv[l]++;
 if(err.length)return;
 const h=keys(q).map(k=>seen.get(k)||own.get(k)).find(Boolean);if(h)dup.push(`#${i+1} repeats ${h}: ${qt.replace(/\n/g,' ').slice(0,70)}`);
 keys(q).forEach(k=>own.has(k)||own.set(k,'this file #'+(i+1)));});
if(err.length){console.log('FAIL\n'+err.slice(0,30).join('\n'));process.exit(1)}
if(dup.length){console.log(`${dup.length} DUPLICATES (replace each with a different question):\n`+dup.join('\n'));process.exit(1)}
console.log(`OK ${d.length} items, levels e/m/h ${lv.e}/${lv.m}/${lv.h}`);
