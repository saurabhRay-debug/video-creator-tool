// Mixes voice, music and sound effects into mix.m4a.
//
// Usage: node scripts/mix.mjs videos/<slug>
//
// music_plan.json: placements { cue, fromBeat, toBeat, offset, gain, fadeIn, fadeOut, lead? }.
//   `cue` is a file in music/ (no .mp3). It plays from second `offset` of the
//   file, from the start of beat `fromBeat` to the end of beat `toBeat`.
//   Entries with `cue: null` are notes only.
// sfx_plan.json: hits { beat, word?, nth?, offset?, sfx, gain }. The time is
//   found with engine/timing.js, the same code the page uses for the screen
//   shake, so sound and shake land on the same frame.
// Music and sound effects duck under the voice by themselves (sidechain).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cueTime, indexBeats } from '../engine/timing.js';

const dir = process.argv[2];
const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const beats = indexBeats(read('beats.json'));
const { words } = read('words.json');
const music = read('music_plan.json').filter((p) => p.cue);
const sfx = existsSync(join(dir, 'sfx_plan.json')) ? read('sfx_plan.json') : [];
const total = beats.at(-1).end + (Number(process.env.MIX_TAIL) || 0); // MIX_TAIL: extra end seconds (end card), the last music placement runs into it
// Optional mix.json { musicBus, sfxBus, duck } overrides the bus levels for one
// video (the Polity series wants the music lower and ducked harder).
const mixCfg = existsSync(join(dir, 'mix.json')) ? read('mix.json') : {};
const musicBus = mixCfg.musicBus ?? 0.40, sfxBus = mixCfg.sfxBus ?? 0.55, duck = mixCfg.duck ?? 6;
// fxDuck: how hard effects duck under the voice; voice: gain on the voice track.
const fxDuck = mixCfg.fxDuck ?? 2.5, voiceGain = mixCfg.voice ?? 1;

const probe = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.toString());
const lenCache = {};
const lengthOf = (f) => (lenCache[f] ??= probe(f));

const inputs = ['-i', join(dir, 'voice.mp3')];
const parts = [];
let n = 1;

const musicLabels = music.map((p, i) => {
  const file = join(dir, 'music', `${p.cue}.mp3`);
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  inputs.push('-i', file);
  // `lead`: start that many seconds before the beat (a sting that has to land in the pause before it).
  const start = p.at ?? Math.max(0, beats[p.fromBeat - 1].start - (p.lead || 0));
  const end = p.until !== undefined ? Math.min(p.until, total) : p.toBeat === beats.length ? total : Math.min(beats[p.toBeat - 1].end, total);
  const off = p.offset || 0;
  // A placement can't run past the end of its file. If it would, it is cut
  // short and the log says so, so the plan can be fixed.
  const len = Math.min(end - start, lengthOf(file) - off);
  if (len < end - start - 0.5) console.warn(`${p.cue} at ${p.at ?? `beat ${p.fromBeat}`}: file ends ${(end - start - len).toFixed(1)} s early`);
  const fi = p.fadeIn ?? 1.5, fo = p.fadeOut ?? 2.5;
  const ms = Math.round(start * 1000);
  parts.push(`[${n++}]atrim=${off}:${(off + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${p.gain ?? 1},adelay=${ms}|${ms}[m${i}]`);
  return `[m${i}]`;
});

// The same sound file can be placed many times, so each file is read once
// and split into as many copies as it has placements.
const sfxByFile = {};
sfx.forEach((c, i) => {
  const at = cueTime(beats, words, c);
  if (at === null) { console.warn(`sfx "${c.sfx}": word "${c.word}" not found in beat ${c.beat}, skipped`); return; }
  (sfxByFile[c.sfx] ??= []).push({ ...c, at, i });
});
const sfxLabels = [];
for (const [name, hits] of Object.entries(sfxByFile)) {
  const file = join(dir, 'sfx', `${name}.mp3`);
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  inputs.push('-i', file);
  const src = n++;
  const copies = hits.map((h) => `[s${h.i}raw]`).join('');
  parts.push(`[${src}]asplit=${hits.length}${copies}`);
  for (const h of hits) {
    const ms = Math.round(Math.max(0, h.at) * 1000);
    parts.push(`[s${h.i}raw]volume=${h.gain ?? 1},adelay=${ms}|${ms}[s${h.i}]`);
    sfxLabels.push(`[s${h.i}]`);
  }
}

const filter = [
  ...parts,
  `${musicLabels.join('')}amix=inputs=${musicLabels.length}:normalize=0,volume=${musicBus}[mus]`,
  `${sfxLabels.join('')}amix=inputs=${sfxLabels.length}:normalize=0,volume=${sfxBus}[fx]`,
  // apad: keep the voice (and the ducking sidechain) running to the end, or music/SFX after the last word get cut off.
  `[0]aresample=44100,volume=${voiceGain},apad=whole_dur=${total.toFixed(3)},asplit=3[v1][v2][v3]`,
  `[mus][v2]sidechaincompress=threshold=0.02:ratio=${duck}:attack=30:release=600:makeup=1[mduck]`,
  // Effects duck less than music: they are short and should still be felt.
  `[fx][v3]sidechaincompress=threshold=0.03:ratio=${fxDuck}:attack=10:release=300:makeup=1[fduck]`,
  // apad + atrim make the mix exactly as long as the video, which holds a
  // moment after the last word.
  `[v1][mduck][fduck]amix=inputs=3:normalize=0:duration=longest,apad,atrim=0:${total.toFixed(3)},alimiter=limit=0.95[out]`,
].join(';');

// MIX_STEM=<file>: write only the ducked music (to measure how loud the music sits under the voice).
const out = process.env.MIX_STEM || join(dir, 'mix.m4a');
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', process.env.MIX_STEM ? filter.replace('[v1][mduck][fduck]amix', '[mduck]anull[out];[v1][fduck]amix').replace('amix=inputs=3:', 'amix=inputs=2:').replace(/,alimiter=limit=0.95\[out\]$/, ',anullsink') : filter, '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', out], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status);
console.log(`wrote ${out} (${probe(out).toFixed(2)} s, ${musicLabels.length} music placements, ${sfxLabels.length} sound effects)`);
