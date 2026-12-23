// node /Users/a1989/video-gen/scripts/tools/cta_v3.mjs ID1 ID2 ID3   (run in an episode dir → out/ad_part2.mp4; earlier one stays as out/ad_part2_v1.mp4)
// owner 2026-12-03: NEW CTA = red subject banner kit/b_subj.png (HISTORY • POLITY • GEOGRAPHY / CINEMATIC VIDEOS) instead of b_ai, Science footage from 7.5 s (same as shorts-ig1/003 cta). OLD_BANNER=1 = old look.
// owner 2026-11-28 v3: speaking clip 1080x470 (was 540) so the CTA frame sits higher.
// owner 2026-11-28 v2: 'Crack Government Exam app' (start → History) = Install Now + Play Store card; Rs 2/Day and 15 Lakh banners sit right under the clip with NO card.
// owner 2026-11-28 CTA format = his own "add geography cta" / "sir history cta" (Drive folders cta + 30 Oct New Sets → assets/cta_drive):
// top 1080x540 = our speaking clip · below = full-width AI-cinematic footage that follows the words (History → history, Geography →
// geography, Science → science) · banner stack under the clip, switched on the words:
//   start → "AI CINEMATIC VIDEOS · HISTORY POLITY GEOGRAPHY" · "दो घंटे" → red "2 घंटे का TOPIC 2 मिनट में समझो" · "unlimited" → Install Now pill +
//   Play Store card + "Rs 2/Day Unlimited Videos" · "15/पंद्रह/पच्चीस लाख" → card + "Used by 15 Lakh+ Students" · "तो/त … download" → pill + card.
import fs from 'fs'; import { execFileSync } from 'child_process';
const ff = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const A = '/Users/a1989/video-gen/assets/cta_drive/', K = A + 'kit/';
const IDS = process.argv.slice(2);
fs.mkdirSync('out/ad', { recursive: true });
const W = (id) => JSON.parse(fs.readFileSync(`qa/${id}.stt.json`)).words.filter((x) => x.type === 'word');
const segs = IDS.map((id) => { let w = W(id); const j = w.findIndex((x) => x.text.startsWith('मैंने')); if (id === IDS[0] && j > 0) w = w.slice(j);
  return [id, Math.max(0, w[0].start - 0.12), Math.min(dur(`clips/${id}.mp4`) - 0.03, w[w.length - 1].end + 0.18)]; });
segs.forEach(([id, a, b], i) => ff(['-ss', a.toFixed(3), '-to', b.toFixed(3), '-i', `clips/${id}.mp4`, '-vf', 'scale=1080:608:force_original_aspect_ratio=increase,crop=1080:470:0:0,fps=30,setsar=1', '-af', 'aresample=48000,afade=t=in:d=0.04', '-ac', '2', '-c:v', 'libx264', '-crf', '16', '-c:a', 'aac', '-b:a', '192k', `out/ad/t${i}.mp4`]));
fs.writeFileSync('out/ad/top.txt', segs.map((_, i) => `file 't${i}.mp4'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'out/ad/top.txt', '-c', 'copy', 'out/ad/top.mp4']);
const offs = []; { let o = 0; segs.forEach(([, a, b]) => { offs.push(o); o += b - a; }); }
const all = segs.flatMap(([id, a], i) => W(id).map((x) => ({ ...x, t: offs[i] + x.start - a }))).filter((x) => x.t >= 0);
const wt = (re, back = 0, after = -1) => { const k = all.findIndex((x) => x.t > after && re.test(x.text)); return k < 0 ? null : Math.max(0, all[Math.max(0, k - back)].t - 0.05); };
const T = dur('out/ad/top.mp4');
const tH = wt(/^history/i) ?? 2.5, tG = wt(/^geography/i) ?? T * 0.18, tS = wt(/^science/i) ?? T * 0.25;
const tA = wt(/घंट/, 1) ?? T * 0.33, tB = wt(/unlimited/i) ?? T * 0.55, tL = wt(/लाख/, 1, tB) ?? T * 0.72, tD = wt(/^(तो|त)$/, 0, tL) ?? T * 0.85;
// footage track 1080x1450: [source, from, until(t on our timeline)]
const SRC = { H: [A + '2 CTA History.mp4', 'crop=1080:960:0:0,scale=1080:1450:force_original_aspect_ratio=increase,crop=1080:1450'], h: [A + '2 CTA History.mp4', 'crop=1080:960:0:960,scale=1080:1450:force_original_aspect_ratio=increase,crop=1080:1450'], G: [A + 'visuals geography.mp4', 'scale=1080:1920,crop=1080:1450:0:235'],
  S: [A + 'RAW 4 - Science.mp4', 'crop=480:700:90:200,scale=1080:1450:force_original_aspect_ratio=increase,crop=1080:1450'] };
const FT = [['H', 1, 0, tG], ['G', 1, tG, tS], ['S', 7.5, tS, tA], ['G', 7, tA, tB], ['h', 9, tB, tL], ['S', 14, tL, tD], ['G', 20, tD, T]];
FT.forEach(([s, from, a, b], i) => ff(['-ss', String(from), '-i', SRC[s][0], '-t', (b - a + 0.1).toFixed(3), '-an', '-vf', `${SRC[s][1]},fps=30,setsar=1,trim=0:${(b - a).toFixed(3)}`, '-c:v', 'libx264', '-crf', '16', `out/ad/f${i}.mp4`]));
fs.writeFileSync('out/ad/foot.txt', FT.map((_, i) => `file 'f${i}.mp4'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'out/ad/foot.txt', '-c', 'copy', 'out/ad/foot.mp4']);
const en = (a, b) => `enable='between(t,${a.toFixed(3)},${(b - 0.001).toFixed(3)})'`;
const f = [`color=black:s=1080x1920:r=30:d=${T.toFixed(3)}[bg]`, `[0:v]setpts=PTS-STARTPTS[top]`, `[1:v]setpts=PTS-STARTPTS[ft]`,
  `[bg][ft]overlay=0:470:eof_action=repeat[x0]`, `[x0][top]overlay=0:0:eof_action=repeat[x1]`,
  `[x1][2:v]overlay=0:470:${en(tH, tA)}[x2]`, `[x2][3:v]overlay=0:470:${en(tA, tB)}[x3]`,
  `[x3][4:v]overlay=0:470:${en(0, tH)}[x4a]`, `[x4a][4:v]overlay=0:470:${en(tD, T + 1)}[x4]`, `[x4][5:v]overlay=0:470:${en(tB, tL)}[x5]`, `[x5][6:v]overlay=0:470:${en(tL, tD)}[x6]`,
  `[x6][7:v]overlay=(W-w)/2:470-62:${en(0, tH)}[x7]`, `[x7][7:v]overlay=(W-w)/2:470-62:${en(tD, T + 1)},format=yuv420p[v]`].join(';');
const SONG = process.env.SONG_AT && fs.existsSync('music/song.mp3');   // Seema Ep 1/2: the episode song continues under the CTA at 0.08
ff(['-i', 'out/ad/top.mp4', '-i', 'out/ad/foot.mp4', ...[process.env.OLD_BANNER ? 'b_ai' : 'b_subj', 'b_2gh', 'card', process.env.LAKH === '25' ? 'b_rs2_25' : 'b_rs2', process.env.LAKH === '25' ? 'b_25' : 'b_15', 'sticker'].flatMap((n) => ['-loop', '1', '-t', T.toFixed(3), '-i', K + n + '.png']),
  ...(SONG ? ['-ss', process.env.SONG_AT, '-i', 'music/song.mp3'] : []),
  '-filter_complex', f + (SONG ? `;[8:a]volume=0.08,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[m];[0:a][m]amix=inputs=2:normalize=0[aout]` : ''), '-map', '[v]', '-map', SONG ? '[aout]' : '0:a', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-r', '30', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', 'out/ad_part2.mp4']);
console.log('cta_v3', T.toFixed(1), 's · History', tH.toFixed(2), 'Geo', tG.toFixed(2), 'Sci', tS.toFixed(2), '· घंटे', tA.toFixed(2), '· unlimited', tB.toFixed(2), '· लाख', tL.toFixed(2), '· तो', tD.toFixed(2));
