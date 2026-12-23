// Prints ElevenLabs character quota (used / limit / left). Run: node --env-file=.env scripts/tools/el_quota.mjs
const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY } });
const j = await r.json();
if (!r.ok) { console.log('error', r.status, JSON.stringify(j).slice(0, 200)); process.exit(1); }
console.log(`tier ${j.tier} · used ${j.character_count} / ${j.character_limit} · left ${j.character_limit - j.character_count} · resets ${new Date(j.next_character_count_reset_unix * 1000).toISOString().slice(0, 10)}`);
