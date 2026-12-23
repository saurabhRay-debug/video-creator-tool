// Word times inside beats. Plain JS with no DOM, so the page (video.js) and
// Node (scripts/mix.mjs) find a word at exactly the same second. That keeps a
// screen shake and its sound effect on the same frame.

// Adds `n` (word count) and `w0` (index of the first word) to every beat.
export function indexBeats(beats) {
  let wi = 0;
  for (const b of beats) {
    b.n = b.text.trim().split(/\s+/).length;
    b.w0 = wi;
    wi += b.n;
  }
  return beats;
}

// Index of the nth word in beat `beat` (1-based) that contains `sub`, or -1.
export function wordIndex(beats, words, beat, sub, nth = 1) {
  const b = beats[beat - 1];
  let seen = 0;
  for (let j = b.w0; j < b.w0 + b.n; j++) {
    if (words[j].word.includes(sub) && ++seen === nth) return j;
  }
  return -1;
}

// Absolute time of a cue { beat, word?, nth?, offset? }. With no word, the
// cue sits at the start of the beat. Returns null if the word is missing.
export function cueTime(beats, words, cue) {
  const b = beats[cue.beat - 1];
  if (!cue.word) return b.start + (cue.offset || 0);
  const j = wordIndex(beats, words, cue.beat, cue.word, cue.nth);
  return j < 0 ? null : words[j].start + (cue.offset || 0);
}
