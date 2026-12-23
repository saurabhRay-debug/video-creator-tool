// ElevenLabs TTS with word timings.
//
// Usage:
//   node --env-file=.env scripts/tts.mjs videos/<slug>          # narration.txt -> voice.mp3 + words.json
//   node --env-file=.env scripts/tts.mjs videos/<slug> --force  # regenerate even if narration did not change
//   node --env-file=.env scripts/tts.mjs --list-voices          # print voice names and ids
//
// Needs ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in .env.
// Optional: ELEVENLABS_MODEL_ID (default eleven_v4, which speaks Hindi and takes up to 10,000 characters per call).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://api.elevenlabs.io/v1';
const key = process.env.ELEVENLABS_API_KEY;
if (!key) fail('ELEVENLABS_API_KEY is missing. Put it in .env and run with: node --env-file=.env ...');

const args = process.argv.slice(2);

if (args.includes('--list-voices')) {
  const res = await fetch(`${API}/voices`, { headers: { 'xi-api-key': key } });
  if (!res.ok) fail(`voices request failed: ${res.status} ${await res.text()}`);
  const { voices } = await res.json();
  for (const v of voices) {
    const l = v.labels || {};
    console.log(`${v.voice_id}  ${v.name}  [${[l.gender, l.accent, l.language].filter(Boolean).join(', ')}]`);
  }
  process.exit(0);
}

const dir = args.find((a) => !a.startsWith('--'));
if (!dir) fail('Give the video folder, e.g. videos/my-topic');
const force = args.includes('--force');

const voiceId = process.env.ELEVENLABS_VOICE_ID;
if (!voiceId) fail('ELEVENLABS_VOICE_ID is missing in .env. Run with --list-voices to pick one.');
const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_v4';

// Windows editors and git may save CRLF. Normalise so the hash stays the same on every OS.
const text = readFileSync(join(dir, 'narration.txt'), 'utf8').replace(/\r\n/g, '\n').trim();
if (!text) fail(`${dir}/narration.txt is empty`);

// `hash` is a fingerprint of the text, voice and model. Each call costs
// ElevenLabs credits, so we skip the call when nothing changed since last time.
const hash = createHash('sha256').update(`${modelId}\n${voiceId}\n${text}`).digest('hex').slice(0, 16);
const wordsPath = join(dir, 'words.json');
const audioPath = join(dir, 'voice.mp3');
if (!force && existsSync(wordsPath) && existsSync(audioPath)) {
  const old = JSON.parse(readFileSync(wordsPath, 'utf8'));
  if (old.hash === hash) {
    console.log(`unchanged, skipped (duration ${old.duration.toFixed(2)} s). Use --force to redo.`);
    process.exit(0);
  }
}

const res = await fetch(`${API}/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text,
    model_id: modelId,
    voice_settings: { stability: 0.5, similarity_boost: 0.75 },
  }),
});
if (!res.ok) fail(`TTS request failed: ${res.status} ${await res.text()}`);
const data = await res.json();

writeFileSync(audioPath, Buffer.from(data.audio_base64, 'base64'));

// `alignment` holds one start and end time per character. Captions need
// words, so we join characters into words and split on whitespace.
const a = data.alignment;
const words = [];
let cur = null;
for (let i = 0; i < a.characters.length; i++) {
  const ch = a.characters[i];
  if (/\s/.test(ch)) {
    if (cur) words.push(cur);
    cur = null;
    continue;
  }
  if (!cur) cur = { word: '', start: a.character_start_times_seconds[i], end: 0 };
  cur.word += ch;
  cur.end = a.character_end_times_seconds[i];
}
if (cur) words.push(cur);

const duration = a.character_end_times_seconds.at(-1) ?? 0;
writeFileSync(wordsPath, JSON.stringify({ hash, modelId, voiceId, duration, words }, null, 2));
console.log(`wrote ${audioPath} and ${wordsPath}: ${words.length} words, ${duration.toFixed(2)} s`);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
