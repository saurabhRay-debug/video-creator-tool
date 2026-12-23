// Uploads finished videos to the CMS (Content Studio → App Content Management →
// Video uploads) by the local-file route, one at a time, then polls every 20 s
// until each is completed or failed. Results go to <out.json>.
//
// Usage: node --env-file=.env scripts/cms_video_upload.mjs <out.json> <file.mp4> "<label>" [<file> "<label>"]…
// The key is read from CMS_VIDEO_UPLOAD_KEY (else CMS_KEY) in .env (never printed). quality is always "high".
// Label = subject · topic · episode, e.g. "Geography · Space · Ep 1 · Big Bang: Birth of the Universe".
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const key = process.env.CMS_VIDEO_UPLOAD_KEY || process.env.CMS_KEY;
const H = { 'x-cms-key': key, 'Content-Type': 'application/json' };
const [out, ...pairs] = process.argv.slice(2);
const jobs = [];
for (let i = 0; i < pairs.length; i += 2) jobs.push({ file: pairs[i], label: pairs[i + 1] });
const api = async (method, path, body) => {
  const r = await fetch(`${BASE}${path}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
};
// quality is always high; thumbnails, the animated + 20 s previews and subtitles are on by default.
const opts = { quality: 'high' };
for (const j of jobs) {
  const name = j.file.split('/').pop();
  const up = await api('POST', '/upload', { name, type: 'video/mp4' });
  const put = spawnSync('curl', ['-sS', '-f', '-T', j.file, '-H', 'Content-Type: video/mp4', up.uploadUrl], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (put.status !== 0) throw new Error(`PUT failed for ${name}: ${put.stderr}`);
  await api('POST', '/upload/done', { uploadId: up.uploadId });
  const v = await api('POST', '/shorts/video-uploads', { uploadId: up.uploadId, label: j.label, options: opts });
  j.uploadId = up.uploadId; j.id = v.videoUpload?.id; j.status = v.videoUpload?.status;
  console.log(`uploaded ${name}: id ${j.id}, ${j.status}`);
  writeFileSync(out, JSON.stringify(jobs, null, 1));
}
const done = (s) => s === 'completed' || s === 'failed';
for (let round = 0; round < 90 && !jobs.every((j) => done(j.status)); round++) {
  await new Promise((r) => setTimeout(r, 20000));
  for (const j of jobs) {
    if (done(j.status)) continue;
    const r = await api('GET', `/shorts/video-uploads/${j.id}`);
    const s = r.videoUpload?.status ?? r.status;
    if (s !== j.status) console.log(`${j.file.split('/').pop()}: ${s}`);
    j.status = s; j.detail = r.videoUpload?.error || r.videoUpload?.message || undefined;
  }
  writeFileSync(out, JSON.stringify(jobs, null, 1));
}
console.log('final:'); for (const j of jobs) console.log(`${j.file.split('/').pop()} | ${j.label} | ${j.id} | ${j.status}`);
