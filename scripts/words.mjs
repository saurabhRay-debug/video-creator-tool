// Prints every beat with its words and start times, for writing a word-timed shot list.
//
// Usage: node scripts/words.mjs videos/<slug>
//
// Output: B12 105.5-112.3 [narrator] पहले@105.5 पग@105.9 …
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/words.mjs videos/<slug>'); process.exit(1); }
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const b = read('beats.json'), w = read('words.json');
const beats = b.beats || b, words = w.words || w, speakers = w.speakers || [];
beats.forEach((x, i) => {
  const ws = words.filter((q) => q.start >= x.start - 0.01 && q.end <= x.end + 0.01);
  const who = speakers[i] ? ` [${speakers[i]}]` : '';
  console.log(`B${i + 1} ${x.start.toFixed(1)}-${x.end.toFixed(1)}${who} ` + ws.map((q) => `${q.word}@${q.start.toFixed(1)}`).join(' '));
});
