// ElevenLabs voice isolator: strips music and effects from a speech track.
//
// Usage: node --env-file=.env scripts/isolate.mjs <in.(wav|mp3)> <out.mp3>
// Skips the call when <out.mp3> exists (each call costs credits).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const [inp, out] = process.argv.slice(2);
const key = process.env.ELEVENLABS_API_KEY;
if (!key || !inp || !out) { console.error('usage: node --env-file=.env scripts/isolate.mjs <in> <out.mp3>'); process.exit(1); }
if (existsSync(out)) { console.log(`${out}: exists, skipped`); process.exit(0); }
const form = new FormData();
form.append('audio', new Blob([readFileSync(inp)]), basename(inp));
const res = await fetch('https://api.elevenlabs.io/v1/audio-isolation', { method: 'POST', headers: { 'xi-api-key': key }, body: form });
if (!res.ok) { console.error(`isolation failed ${res.status} ${(await res.text()).slice(0, 300)}`); process.exit(1); }
writeFileSync(out, Buffer.from(await res.arrayBuffer()));
console.log(`wrote ${out}`);
