// Re-render only some parts of a finished video and splice them in, so a fix does not
// need a full render. Voice, music and SFX are untouched: the audio of the final file
// is copied back as it is.
//
// Usage: node scripts/patch_video.mjs <slug> <final.mp4> <a-b,c-d,...>
//   e.g. node scripts/patch_video.mjs tribal-revolts/ep6 videos/tribal-revolts/ep6/out/tribal-revolts-ep6_hi.mp4 0-13.3,25.5-29.8
//
// Each range is widened to keyframes of out/video_silent.mp4 (a cut there needs no
// re-encode), rendered with `render.mjs --range`, and joined with stream-copied pieces
// of the old video. Rules for video.js: the fix must not change the number or order of
// scenes after the patched parts (scene indices pick the transition style), and the
// timing (beats, shots) must stay the same.
import { spawnSync } from 'node:child_process';
import { renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [slug, finalPath, list] = process.argv.slice(2);
if (!slug || !finalPath || !list) { console.error('usage: node scripts/patch_video.mjs <slug> <final.mp4> <a-b,c-d,...>'); process.exit(1); }
const out = join('videos', slug, 'out');
const silent = join(out, 'video_silent.mp4');
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' }); if (r.status) throw new Error(`${cmd} failed`); return r.stdout; };
const probe = (f, entries) => run('ffprobe', ['-v', 'error', '-select_streams', 'v', ...entries, '-of', 'csv=p=0', f]).trim();

const [fn, fd] = probe(silent, ['-show_entries', 'stream=r_frame_rate']).replace(/,/g, '').split('/').map(Number);
const fps = fn / (fd || 1);
const frames = Number(probe(silent, ['-count_frames', '-show_entries', 'stream=nb_read_frames']).replace(',', ''));
const end = frames / fps;
const kf = probe(silent, ['-skip_frame', 'nokey', '-show_entries', 'frame=pts_time']).split('\n').map((x) => Number(x.replace(',', ''))).concat(end);

// widen each range to keyframes and merge overlaps (old pieces are cut by frame count:
// a time-based stream-copy cut adds a frame at each join)
let R = list.split(',').map((r) => r.split('-').map(Number)).map(([a, b]) => [Math.max(...kf.filter((k) => k <= a + 1e-6)), Math.min(...kf.filter((k) => k >= b - 1e-6))]);
R.sort((x, y) => x[0] - y[0]);
R = R.reduce((m, r) => { const l = m.at(-1); if (l && r[0] <= l[1] + 1e-6) l[1] = Math.max(l[1], r[1]); else m.push([...r]); return m; }, []);
console.log('patching', R.map(([a, b]) => `${a.toFixed(3)}–${b.toFixed(3)}`).join(', '), `of ${end.toFixed(3)} s`);

const pieces = [];
let cursor = 0;
R.forEach(([a, b], i) => {
  if (a > cursor + 1e-6) { const f = join(out, `keep_${i}.mp4`); run('ffmpeg', ['-y', '-v', 'error', '-ss', String(cursor), '-i', silent, '-frames:v', String(Math.round((a - cursor) * fps)), '-c', 'copy', f]); pieces.push(f); }
  run('node', ['render.mjs', slug, '--range', `${a},${b}`]);
  const f = join(out, `fix_${i}.mp4`); renameSync(join(out, 'patch.mp4'), f); pieces.push(f);
  cursor = b;
});
if (cursor < end - 1e-6) { const f = join(out, 'keep_end.mp4'); run('ffmpeg', ['-y', '-v', 'error', '-ss', String(cursor), '-i', silent, '-c', 'copy', f]); pieces.push(f); }

const listFile = join(out, 'patch_list.txt');
writeFileSync(listFile, pieces.map((p) => `file '${join(process.cwd(), p)}'`).join('\n'));
const fixed = join(out, 'video_silent_fixed.mp4');
run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', fixed]);
const got = Number(probe(fixed, ['-count_frames', '-show_entries', 'stream=nb_read_frames']).replace(',', ''));
if (got !== frames) throw new Error(`frame count changed: ${frames} → ${got}; nothing replaced`);

// same audio as before, new picture
const tmp = finalPath.replace(/\.mp4$/, '_patched.mp4');
run('ffmpeg', ['-y', '-v', 'error', '-i', fixed, '-i', finalPath, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', tmp]);
renameSync(tmp, finalPath);
renameSync(fixed, silent);
for (const p of [...pieces, listFile]) rmSync(p, { force: true });
console.log(`patched ${finalPath}: ${frames} frames, ${R.length} parts re-rendered (${R.reduce((s, [a, b]) => s + b - a, 0).toFixed(1)} s)`);
