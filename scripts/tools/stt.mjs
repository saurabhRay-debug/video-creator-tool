// node --env-file=.env scripts/tools/stt.mjs <audio> <out.json> — ElevenLabs Scribe (Hindi, diarized) → prints lines by speaker
import fs from 'fs';
const [inp, out] = process.argv.slice(2);
const fd = new FormData();
fd.append('model_id', 'scribe_v1'); fd.append('language_code', 'hin'); fd.append('diarize', 'true');
fd.append('file', new Blob([fs.readFileSync(inp)]), 'a.mp4');
const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: fd });
const d = await r.json(); fs.writeFileSync(out, JSON.stringify(d));
if (!d.words) { console.log(JSON.stringify(d).slice(0, 300)); process.exit(1); }
let cur, line = '';
for (const w of d.words) {
  if (w.type === 'spacing') { line += ' '; continue; } if (w.type !== 'word') continue;
  if (w.speaker_id !== cur) { if (line.trim()) console.log(`[${cur}] ${line.trim()}`); cur = w.speaker_id; line = `(${w.start.toFixed(1)}s) `; }
  line += w.text;
}
console.log(`[${cur}] ${line.trim()}`);
