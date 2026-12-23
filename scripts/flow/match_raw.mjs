// node scripts/flow/match_raw.mjs <ep dir> <batch.txt> — Scribe each raw/raw_NN.mp4, match its words to the [ID] dialogue line in the
// batch, then copy to clips/<ID>.mp4 + qa/<ID>.stt.json / .txt. Needs ELEVENLABS_API_KEY in env.
import fs from 'fs'; import { execFileSync } from 'child_process';
const [D, B] = process.argv.slice(2);
const want = [...fs.readFileSync(B, 'utf8').matchAll(/^\[([A-Z0-9]+)\][^\n]*?"([^"]{4,})" perfect/gm)].map((m) => ({ id: m[1], line: m[2] }));
const tok = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 1);
fs.mkdirSync(`${D}/clips`, { recursive: true }); fs.mkdirSync(`${D}/qa`, { recursive: true });
const raws = fs.readdirSync(`${D}/raw`).filter((f) => /^raw_\d+\.mp4$/.test(f));
const res = await Promise.all(raws.map(async (f) => {
  const a = `${D}/raw/${f.replace('.mp4', '.m4a')}`; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${D}/raw/${f}`, '-vn', '-c:a', 'aac', a]);
  const fd = new FormData(); fd.append('model_id', 'scribe_v1'); fd.append('language_code', 'hin'); fd.append('file', new Blob([fs.readFileSync(a)]), 'a.m4a');
  const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: fd });
  const j = await r.json(); return { f, j, text: j.text || '' };
}));
const used = new Set();
const scored = []; for (const r of res) { const t = new Set(tok(r.text)); for (const w of want) { const L = tok(w.line); const s = L.filter((x) => t.has(x)).length / Math.max(1, L.length); scored.push({ r, w, s }); } }
scored.sort((a, b) => b.s - a.s); const doneR = new Set();
for (const { r, w, s } of scored) { if (used.has(w.id) || doneR.has(r.f) || s < 0.3) continue; used.add(w.id); doneR.add(r.f);
  fs.copyFileSync(`${D}/raw/${r.f}`, `${D}/clips/${w.id}.mp4`); fs.writeFileSync(`${D}/qa/${w.id}.stt.json`, JSON.stringify(r.j)); fs.writeFileSync(`${D}/qa/${w.id}.txt`, r.text);
  console.log(w.id.padEnd(5), r.f, s.toFixed(2), '|', r.text); }
console.log('missing:', want.filter((w) => !used.has(w.id)).map((w) => w.id).join(' ') || 'none', '· unmatched raws:', res.filter((r) => !doneR.has(r.f)).map((r) => r.f + ' ' + r.text).join(' | ') || 'none');
