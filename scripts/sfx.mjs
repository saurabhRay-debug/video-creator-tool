// ElevenLabs sound effects: one file per entry in sfx_cues.json.
//
// Usage: node --env-file=.env scripts/sfx.mjs videos/<slug> [--force]
// Reads videos/<slug>/sfx_cues.json: [{ id, seconds, prompt }]
// Writes videos/<slug>/sfx/<id>.mp3. Existing files are skipped, since each
// call costs credits.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.error('ELEVENLABS_API_KEY is missing. Run with: node --env-file=.env ...');
  process.exit(1);
}
const dir = process.argv[2];
const force = process.argv.includes('--force');
const cues = JSON.parse(readFileSync(join(dir, 'sfx_cues.json'), 'utf8'));
mkdirSync(join(dir, 'sfx'), { recursive: true });

for (const c of cues) {
  const out = join(dir, 'sfx', `${c.id}.mp3`);
  if (existsSync(out) && !force) {
    console.log(`${c.id}: exists, skipped`);
    continue;
  }
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: c.prompt, duration_seconds: c.seconds, prompt_influence: 0.5 }),
  });
  if (!res.ok) {
    console.error(`${c.id}: failed ${res.status} ${(await res.text()).slice(0, 300)}`);
    process.exit(1);
  }
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log(`${c.id}: wrote ${out}`);
}
