// Adds shared-library voices to the account in ELEVENLABS_API_KEY. Usage: node scripts/tools/el_voices_add.mjs <voiceId>:<searchName> ...
const H = { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' };
for (const arg of process.argv.slice(2)) {
  const [id, name] = arg.split(':');
  let hit = null;
  for (const q of [name, id]) {
    const r = await fetch(`https://api.elevenlabs.io/v1/shared-voices?page_size=100&search=${encodeURIComponent(q)}`, { headers: H });
    const j = await r.json(); hit = (j.voices || []).find((v) => v.voice_id === id); if (hit) break;
  }
  if (!hit) { console.log(id, name, 'NOT FOUND in shared library'); continue; }
  const r2 = await fetch(`https://api.elevenlabs.io/v1/voices/add/${hit.public_owner_id}/${id}`, { method: 'POST', headers: H, body: JSON.stringify({ new_name: hit.name }) });
  console.log(id, name, '→', hit.name, r2.status, (await r2.text()).slice(0, 100));
}
