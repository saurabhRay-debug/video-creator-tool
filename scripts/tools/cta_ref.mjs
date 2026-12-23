// node /Users/a1989/video-gen/scripts/tools/cta_ref.mjs ID1 ID2 ID3  (run in an episode dir; writes out/ad_part2.mp4, old one kept as out/ad_part2_v1.mp4)
// owner 2026-11-28: CTA copied from ref reel Dc_7aXQADUv (videos/ref-Dc_7aXQADUv): top = our speaking clip (1080x510), white "Install Now 👇"
// pill at its bottom; lower = the ref's own app panels (1.5x of the ref frame), each panel time-mapped to the words being spoken:
//   A1 app card + history videos (start → "दो घंटे") · B red "2 घंटे का TOPIC / 2 मिनट में समझो" (→ "और/आ सबसे") · A2 app card + space videos
//   (→ "unlimited") · C Play Store + "15 LAKH+ / RS 2/DAY" banner (→ "तो/त … download") · D Play Store "Install Now" + arrow (→ end).
import fs from 'fs'; import { execFileSync } from 'child_process';
const ff = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const REF = '/Users/a1989/video-gen/videos/ref-Dc_7aXQADUv/ref.mp4', STK = '/Users/a1989/video-gen/assets/cta_ref/install_now.png';
const IDS = process.argv.slice(2);
fs.mkdirSync('out/ad', { recursive: true });
const W = (id) => JSON.parse(fs.readFileSync(`qa/${id}.stt.json`)).words.filter((x) => x.type === 'word');
const segs = IDS.map((id) => { let w = W(id); const k = w.findIndex((x) => x.text.startsWith('मैंने') || x.text.startsWith('हम')); if (id === IDS[0] && k > 0 && w[0].text.startsWith('Coaching')) w = w.slice(k); { const j = w.findIndex((x) => x.text.startsWith('मैंने')); if (id === IDS[0] && j > 0) w = w.slice(j); }
  return [id, Math.max(0, w[0].start - 0.12), Math.min(dur(`clips/${id}.mp4`) - 0.03, w[w.length - 1].end + 0.18)]; });
segs.forEach(([id, a, b], i) => ff(['-ss', a.toFixed(3), '-to', b.toFixed(3), '-i', `clips/${id}.mp4`, '-vf', 'scale=1080:608:force_original_aspect_ratio=increase,crop=1080:608,fps=30,setsar=1', '-af', 'aresample=48000,afade=t=in:d=0.04', '-ac', '2', '-c:v', 'libx264', '-crf', '16', '-c:a', 'aac', '-b:a', '192k', `out/ad/t${i}.mp4`]));
fs.writeFileSync('out/ad/top.txt', segs.map((_, i) => `file 't${i}.mp4'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'out/ad/top.txt', '-c', 'copy', 'out/ad/top.mp4']);
const offs = []; { let o = 0; segs.forEach(([, a, b]) => { offs.push(o); o += b - a; }); }
const all = segs.flatMap(([id, a], i) => W(id).map((x) => ({ ...x, t: offs[i] + x.start - a }))).filter((x) => x.t >= 0);
const wt = (re, back = 0, after = -1) => { const k = all.findIndex((x) => x.t > after && re.test(x.text)); return k < 0 ? null : all[Math.max(0, k - back)].t; };
const T = dur('out/ad/top.mp4');
const tA = wt(/घंट/, 1) ?? T * 0.3, tS = wt(/^(और|आ)$/, 0, tA) ?? T * 0.45, tB = wt(/unlimited/i) ?? T * 0.6, tD = wt(/^(तो|त)$/, 0, tB) ?? T * 0.85;
const P1 = [[60.2, 64.03, 0, tA], [64.03, 67.13, tA, tS], [67.13, 70.53, tS, tB]], P2 = [[70.97, 72.87, tB, tD], [72.87, 74.70, tD, T]];
const piece = (lbl, [a, b, x, y], cy, h) => `[${lbl}]trim=${a}:${b},setpts=(PTS-STARTPTS)*${((y - x) / (b - a)).toFixed(5)},crop=720:${h}:0:${cy},scale=1080:${h * 1.5}:flags=lanczos,unsharp=5:5:0.6,setsar=1[${lbl}o]`;
const f = [`[0:v]fps=30,split=5[r0][r1][r2][r3][r4]`,
  piece('r0', P1[0], 340, 940), piece('r1', P1[1], 340, 940), piece('r2', P1[2], 340, 940), piece('r3', P2[0], 324, 956), piece('r4', P2[1], 324, 956),
  `[r0o][r1o][r2o]concat=n=3:v=1:a=0,fps=30,tpad=stop_mode=clone:stop_duration=1,trim=0:${tB.toFixed(3)}[l1]`,
  `[r3o][r4o]concat=n=2:v=1:a=0,fps=30,tpad=stop_mode=clone:stop_duration=1,trim=0:${(T - tB).toFixed(3)},setpts=PTS-STARTPTS[l2]`,
  `[1:v]split=2[u1][u2];[u1]trim=0:${tB.toFixed(3)},crop=1080:510:0:0[k1];[u2]trim=${tB.toFixed(3)},setpts=PTS-STARTPTS,crop=1080:486:0:0[k2]`,
  `[k1][l1]vstack[v1];[v1][2:v]overlay=x=(W-w)/2+15:y=${510 - 82}:shortest=1[s1];[k2][l2]vstack[s2];[s1][s2]concat=n=2:v=1:a=0,format=yuv420p[v]`].join(';');
ff(['-i', REF, '-i', 'out/ad/top.mp4', '-loop', '1', '-i', STK, '-filter_complex', f, '-map', '[v]', '-map', '1:a', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-r', '30', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', 'out/ad_part2.mp4']);
console.log('cta_ref', T.toFixed(1), 's · घंटे', tA.toFixed(2), '· और', tS.toFixed(2), '· unlimited', tB.toFixed(2), '· तो', tD.toFixed(2));
