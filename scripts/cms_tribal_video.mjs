// Uploads only the finished Hindi film of Tribal Revolts episodes to the CMS (videoHi, then
// video + masterVideo and durSec on the episode). Nothing else on the episode is touched.
//
// Usage: node --env-file=.env scripts/cms_tribal_video.mjs <episodeNo> [<episodeNo> ...]
// Reads videos/tribal-revolts/epN/out/tribal-revolts-epN_hi.mp4. The key comes from CMS_KEY.
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const key = process.env.CMS_KEY, nums = process.argv.slice(2).map(Number).filter(Boolean);
if (!key || !nums.length) { console.error('usage: node --env-file=.env scripts/cms_tribal_video.mjs <episodeNo> ...'); process.exit(1); }
const H = { 'x-cms-key': key, 'Content-Type': 'application/json' };
const title = JSON.parse(readFileSync('videos/tribal-revolts/cms_content.json', 'utf8')).show.title;
async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 300)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}
await api('GET', 'ping');
for (const no of nums) {
  const file = `videos/tribal-revolts/ep${no}/out/tribal-revolts-ep${no}_hi.mp4`, name = `tribal-revolts-ep${no}-full.mp4`;
  const dur = Math.round(Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).stdout));
  console.log(`ep ${no}: ${file} (${(statSync(file).size / 1e6).toFixed(0)} MB, ${dur} s)`);
  const start = await api('POST', 'upload', { name, type: 'video/mp4', attach: { show: { title }, episodeNo: no, field: 'videoHi' } });
  // curl, not fetch: fetch gives up after 5 min without response headers, and a 200 MB film on a slow line takes longer
  const put = spawnSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'PUT', '-H', 'Content-Type: video/mp4', '--upload-file', file, start.uploadUrl], { encoding: 'utf8' });
  console.log(`PUT ${name} ${put.stdout}`);
  if (put.stdout !== '200') throw new Error(`PUT ${name} failed: ${put.stderr}`);
  const done = await api('POST', 'upload/done', { uploadId: start.uploadId });
  const url = done.file?.url ?? done.url;
  if (!url) throw new Error('no url returned');
  await api('POST', 'episode', { show: { title }, episode: { no, video: url, masterVideo: url, durSec: dur } });
}
console.log('done');
