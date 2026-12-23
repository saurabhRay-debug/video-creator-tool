// Checks that each voice ID is usable on the account in ELEVENLABS_API_KEY. Usage: node scripts/tools/el_voices_check.mjs id1 id2 ...
for (const id of process.argv.slice(2)) {
  const r = await fetch(`https://api.elevenlabs.io/v1/voices/${id}`, { headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY } });
  const j = await r.json().catch(() => ({}));
  console.log(id, r.status, j.name || '', j.category || '', JSON.stringify(j.detail || '').slice(0, 80));
}
