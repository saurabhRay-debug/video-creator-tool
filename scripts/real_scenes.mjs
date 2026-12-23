// The real-scenes version of an episode: every cinematic slot that has a clip
// (clips/<id>.mp4, from scripts/minimax_t2v.mjs) replaces the animated picture,
// and the slot's type layer (out/overlays/overlay_<id>_<lang>.mov, from
// scripts/tv_overlays.mjs ... all) goes back on top. Slots without a clip keep
// the motion graphics. The sound is the finished mix of the motion-graphics film.
//
// Usage: node scripts/real_scenes.mjs <epDir> <lang> <finished.mp4> <out.mp4>
//   e.g. node scripts/real_scenes.mjs videos/tribal-revolts/ep2 hi \
//          videos/tribal-revolts/ep2/out/tribal-revolts-ep2_hi.mp4 videos/tribal-revolts/ep2/out/tribal-revolts-ep2_hi_real.mp4
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, lang, finished, out] = process.argv.slice(2);
if (!out) { console.error('usage: node scripts/real_scenes.mjs <epDir> <lang> <finished.mp4> <out.mp4>'); process.exit(1); }
const TV = { x: 80, y: 292, w: 880, h: 495 }; // engine/ember2.js
const { shots } = JSON.parse(readFileSync(join(dir, 'cinematic.json'), 'utf8'));

const inputs = ['-i', finished], parts = [];
let n = 1, prev = '0:v', used = 0;
for (const s of shots) {
  const clip = join(dir, 'clips', `${s.id}.mp4`), ov = join(dir, 'out', 'overlays', `overlay_${s.id}_${lang}.mov`);
  if (!existsSync(clip)) { console.log(`${s.id}: no clip, motion graphics stay`); continue; }
  if (!existsSync(ov)) { console.error(`${s.id}: overlay missing (${ov}); run scripts/tv_overlays.mjs ... all`); process.exit(1); }
  const { in: a, dur } = s[lang];
  const ci = n++, oi = n++;
  inputs.push('-i', clip, '-i', ov);
  const [w, h, x, y] = s.type === 'TV' ? [TV.w, TV.h, TV.x, TV.y] : [1920, 1080, 0, 0];
  // cover the slot (crop, never stretch), start the clip at the slot's in-time; a fast fade
  // through black at both ends, like the motion-graphics film (no slides)
  parts.push(`[${ci}:v]fps=30,scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},trim=0:${dur.toFixed(3)},fade=t=in:st=0:d=0.15,fade=t=out:st=${(dur - 0.15).toFixed(3)}:d=0.15,setpts=PTS-STARTPTS+${a.toFixed(3)}/TB[c${ci}]`);
  parts.push(`[${oi}:v]fps=30,format=rgba,setpts=PTS-STARTPTS+${a.toFixed(3)}/TB[o${oi}]`);
  const en = `enable='between(t,${a.toFixed(3)},${(a + dur).toFixed(3)})'`;
  parts.push(`[${prev}][c${ci}]overlay=${x}:${y}:eof_action=pass:${en}[b${ci}]`);
  parts.push(`[b${ci}][o${oi}]overlay=0:0:eof_action=pass:${en}[b${oi}]`);
  prev = `b${oi}`; used++;
}
if (!used) { console.error('no clips yet'); process.exit(1); }
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', parts.join(';'), '-map', `[${prev}]`, '-map', '0:a',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`${out}: ${used} of ${shots.length} slots with real clips`);
