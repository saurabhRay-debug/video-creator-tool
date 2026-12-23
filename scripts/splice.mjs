// Builds an episode's voice from pieces: new lines plus a beat range of an
// existing voice. No new TTS for the reused part, so no extra credits.
//
// Usage: node scripts/splice.mjs videos/<episode>
// Reads videos/<episode>/episode.json:
//   { "parts": [
//       { "from": "parts/intro" },                       // a folder with narration.txt, voice.mp3, words.json
//       { "gap": 2.6 },                                  // silence, seconds
//       { "from": "../revolt-1857", "beats": [1, 9] },   // beats 1..9 of another video's voice
//       { "from": "parts/outro" } ] }
// Writes voice.mp3, words.json and narration.txt in the episode folder.
// Lines in narration.txt are beats; a part's own lines are kept as they are.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const ep = JSON.parse(readFileSync(join(dir, 'episode.json'), 'utf8'));
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

const lines = [], words = [], inputs = [], chain = [];
let t = 0, n = 0;

for (const part of ep.parts) {
  if (part.gap) {
    chain.push(`aevalsrc=0:d=${part.gap}:s=44100:c=stereo[g${n}]`);
    inputs.push(null);
    chain.push(null);
    n++;
    t += part.gap;
    continue;
  }
  const src = join(dir, part.from);
  const text = readFileSync(join(src, 'narration.txt'), 'utf8').trim().split(/\r?\n/);
  const w = readJson(join(src, 'words.json'));
  let from = 0, to = w.duration, srcLines = text, srcWords = w.words;
  if (part.beats) {
    // Cut beats a..b out of a longer voice, using that video's beats.json.
    const beats = readJson(join(src, 'beats.json'));
    const [a, b] = part.beats;
    from = a === 1 ? 0 : beats[a - 1].start;
    to = b < beats.length ? beats[b].start : w.duration;
    srcLines = text.slice(a - 1, b);
    const skip = text.slice(0, a - 1).join(' ').split(/\s+/).filter(Boolean).length;
    const take = srcLines.join(' ').split(/\s+/).length;
    srcWords = w.words.slice(skip, skip + take);
  }
  lines.push(...srcLines);
  for (const x of srcWords) words.push({ word: x.word, start: x.start - from + t, end: x.end - from + t });
  inputs.push(join(src, 'voice.mp3'));
  chain.push(`[${inputs.filter(Boolean).length - 1}]atrim=${from}:${to},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo[g${n}]`);
  n++;
  t += to - from;
}

// Silence parts were pushed as two placeholders above; drop them from the
// input list and keep only real filter strings.
const files = inputs.filter(Boolean);
const filters = chain.filter(Boolean);
const filter = `${filters.join(';')};${Array.from({ length: n }, (_, i) => `[g${i}]`).join('')}concat=n=${n}:v=0:a=1[out]`;
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', filter, '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', join(dir, 'voice.mp3')], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status);

writeFileSync(join(dir, 'narration.txt'), lines.join('\n') + '\n');
writeFileSync(join(dir, 'words.json'), JSON.stringify({ hash: 'spliced', duration: t, words }, null, 2));
console.log(`wrote ${dir}/voice.mp3 (${t.toFixed(2)} s), ${lines.length} lines, ${words.length} words`);
