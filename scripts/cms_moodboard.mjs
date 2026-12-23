// Adds one mood board file (PDF or image) to a Tribal Revolts episode in the CMS (attach field
// "moodboard": it adds, never replaces). The note carries the colour theme and hex codes.
//
// Usage: node --env-file=.env scripts/cms_moodboard.mjs <episodeNo> <file> "<note>"
// The key comes from CMS_KEY.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const [no, file, note] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
const key = process.env.CMS_KEY;
if (!key || !no || !file) { console.error('usage: node --env-file=.env scripts/cms_moodboard.mjs <episodeNo> <file> "<note>"'); process.exit(1); }
const title = JSON.parse(readFileSync('videos/tribal-revolts/cms_content.json', 'utf8')).show.title;
const type = { '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }[extname(file).toLowerCase()];
async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 300)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}
const name = `tribal-revolts-ep${String(no).padStart(2, '0')}-${basename(file)}`;
const start = await api('POST', 'upload', { name, type, attach: { show: { title }, episodeNo: no, field: 'moodboard', note } });
const put = spawnSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'PUT', '-H', `Content-Type: ${type}`, '--upload-file', file, start.uploadUrl], { encoding: 'utf8' });
console.log(`PUT ${name} ${put.stdout}`);
if (put.stdout !== '200') throw new Error(`PUT failed: ${put.stderr}`);
await api('POST', 'upload/done', { uploadId: start.uploadId });
