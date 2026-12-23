// usage: node check.mjs mockNN.json
import fs from 'fs';
const f=process.argv[2];const d=JSON.parse(fs.readFileSync(f,'utf8'));
const want={R:30,M:25,S:25,G:20},c={R:0,M:0,S:0,G:0},ans=[0,0,0,0];let err=[];
if(!d.title||!d.level||!Array.isArray(d.q))err.push('need title, level, q');
const order='RMSG';let last=0;
(d.q||[]).forEach((q,i)=>{const [s,t,qt,o,a,e]=q;
 if(!(s in want))err.push(i+': bad section');else{const k=order.indexOf(s);if(k<last)err.push(i+': sections out of order');last=k;c[s]++}
 if(typeof t!=='string'||!t||typeof qt!=='string'||qt.length<8)err.push(i+': topic/question');
 if(!Array.isArray(o)||o.length!==4||o.some(x=>typeof x!=='string'||!x))err.push(i+': need 4 options');
 else if(new Set(o).size!==4)err.push(i+': duplicate options');
 if(![0,1,2,3].includes(a))err.push(i+': answer 0-3');else ans[a]++;
 if(typeof e!=='string'||e.length<8)err.push(i+': explanation');});
for(const s in want)if(c[s]!==want[s])err.push(`${s}: ${c[s]} (want ${want[s]})`);
if(Math.min(...ans)<15)err.push('answer spread A-D too uneven: '+ans);
console.log(err.length?'FAIL\n'+err.join('\n'):'OK '+JSON.stringify(c)+' answers A-D '+ans);
process.exit(err.length?1:0);
