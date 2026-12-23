// Turns narration lines + voice word timings into beat times.
//
// Usage: node scripts/beats.mjs videos/<slug>
// Reads narration.txt (one line = one beat) and words.json.
// Writes beats.json: [{ i, start, end, text }], times in seconds.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) {
  console.error('Give the video folder, e.g. videos/my-topic');
  process.exit(1);
}

const lines = readFileSync(join(dir, 'narration.txt'), 'utf8').trim().split(/\r?\n/);
const { words, duration } = JSON.parse(readFileSync(join(dir, 'words.json'), 'utf8'));

const counts = lines.map((l) => l.trim().split(/\s+/).length);
const total = counts.reduce((a, b) => a + b, 0);
if (total !== words.length) {
  // The voice splits words on spaces, same as here. A mismatch means
  // narration.txt changed after the voice was made. Redo the voice first.
  console.error(`word count mismatch: narration ${total}, voice ${words.length}. Run tts.mjs again.`);
  process.exit(1);
}

// Each beat starts where its first word starts. It ends where the next beat
// starts, so the pause between lines belongs to the earlier beat. The last
// beat runs to the end of the audio plus a short hold.
const beats = [];
let w = 0;
for (let i = 0; i < lines.length; i++) {
  beats.push({ i: i + 1, start: i === 0 ? 0 : words[w].start, text: lines[i] });
  w += counts[i];
}
for (let i = 0; i < beats.length; i++) {
  beats[i].end = i + 1 < beats.length ? beats[i + 1].start : duration + 1.5;
}

writeFileSync(join(dir, 'beats.json'), JSON.stringify(beats, null, 2));
for (const b of beats) console.log(String(b.i).padStart(2), b.start.toFixed(2).padStart(7), (b.end - b.start).toFixed(1).padStart(5) + 's');
console.log(`total ${beats.at(-1).end.toFixed(2)} s`);
