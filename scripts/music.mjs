// ElevenLabs Music: one instrumental track per cue.
//
// Usage: node --env-file=.env scripts/music.mjs videos/<slug> [--force]
// Reads videos/<slug>/music_cues.json: [{ id, seconds, prompt }]
// Writes videos/<slug>/music/<id>.mp3. A cue whose file exists is skipped,
// because each call costs credits. Use --force to make them again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.error('ELEVENLABS_API_KEY is missing. Run with: node --env-file=.env ...');
  process.exit(1);
}
const dir = process.argv[2];
const force = process.argv.includes('--force');
const model = process.env.ELEVENLABS_MUSIC_MODEL || 'music_v1';

const cues = JSON.parse(readFileSync(join(dir, 'music_cues.json'), 'utf8'));
mkdirSync(join(dir, 'music'), { recursive: true });

for (const cue of cues) {
  const out = join(dir, 'music', `${cue.id}.mp3`);
  if (existsSync(out) && !force) {
    console.log(`${cue.id}: exists, skipped`);
    continue;
  }
  const res = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: cue.prompt,
      music_length_ms: Math.round(cue.seconds * 1000),
      model_id: model,
      force_instrumental: true,
    }),
  });
  if (!res.ok) {
    console.error(`${cue.id}: failed ${res.status} ${(await res.text()).slice(0, 300)}`);
    process.exit(1);
  }
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log(`${cue.id}: wrote ${out}`);
}
