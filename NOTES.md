# NOTES

## Lesson from revolt-1857 v1 (user feedback, 2026-10-26)

v1 had too little motion: scenes sat still for 10-20 s, so viewers would leave. For Reels, **something must move on screen at every moment**, and the picture must react to the voice:

- Camera always drifts or zooms a little, and "punches in" on key words.
- Impacts (shots, stamps, gates, swords) get a screen shake and a sound effect on the exact word.
- Beat changes are fast (whip/slide), not slow fades.
- Captions pop in group by group; key words are bigger and coloured.
- Ambient particles (dust, embers) keep even a still portrait alive.
- Music and sound effects carry the drama: risers before a turn, a boom on the reveal, short silences only on purpose.
- Chapter banners and a progress bar tell viewers where they are in a long video.

## Engine (Canvas route, prompt.md section 4)

Built with the first video (revolt-1857). Freeze after that video is approved: later videos change only `videos/<slug>/`.

- `index.html?video=<slug>` loads `videos/<slug>/video.js`, `beats.json`, `words.json`. Without `&render` it plays a live preview with the voice (click once, Space pauses, arrows jump 5 s).
- `engine/fx.js`: camera drift + punch-in + shake, whip support, dust, embers, chapter banner, progress bar, `slam` text. `engine/timing.js`: word times shared by the page and `scripts/mix.mjs`, so a shake and its sound effect land on the same frame.
- Per video: `KEY` (key words per beat, in video.js), `CHAPTER`, `EMBER`, and `sfx_plan.json` (sound + shake per word).
- `engine/`: `core.js` (easing, hash), `paper.js` (parchment), `text.js` (Devanagari-safe text), `map.js` (Ganga–Yamuna plain, cities, no borders), `icons.js` (silhouettes, props), `ui.js` (date stamp, character card, captions), `main.js` (page contract).
- Deviation from prompt.md rule 3: scenes live in one `video.js` per video (one function per beat), not one file per scene. Beats are short and share helpers, so one file is easier to read.

## Commands

```bash
node --env-file=.env scripts/tts.mjs videos/<slug>     # voice + words.json (skips if narration unchanged)
node scripts/beats.mjs videos/<slug>                   # beats.json from narration lines + word times
node --env-file=.env scripts/music.mjs videos/<slug>   # music cues (skips existing files)
node --env-file=.env scripts/sfx.mjs videos/<slug>     # sound effects from sfx_cues.json (skips existing files)
node scripts/mix.mjs videos/<slug>                     # mix.m4a: voice + music (music_plan.json) + effects (sfx_plan.json)
node render.mjs <slug> --check                         # draw every beat, report errors
node render.mjs <slug> --stills 10,20                  # PNGs in videos/<slug>/qa/
node scripts/sheet.mjs videos/<slug>                   # contact sheets of the stills
node render.mjs <slug> --workers 4                     # out/video_silent.mp4
node scripts/serve.mjs 8000                            # preview with seek bar: localhost:8000/index.html?video=<slug>
# (not python http.server: it has no Range support, so audio seeking breaks)
```

## 1857 series (4 episodes, flat glowing style)

The long revolt-1857 video is split into 4 linked episodes of about 2-2.5 min. Each starts with a cold-open hook and a title sting, and ends on a cliffhanger plus a teaser for the next part. Reused voice comes from `videos/revolt-1857` (no new TTS); only the new intro/outro lines are generated.

| Ep | Folder | Old beats | Status |
|---|---|---|---|
| 1 · चिंगारी | `videos/1857-ep1` | 1–9 | built, rendering for review |
| 2 · आग | — | 10–17 | not started |
| 3 · तूफ़ान | — | 18–26 | not started |
| 4 · अंत और शुरुआत | — | 27–36 | not started |

Episode build: write `parts/intro` and `parts/outro` narration → `scripts/tts.mjs` on each → `episode.json` → `scripts/splice.mjs` → `scripts/beats.mjs` → `video.js` (style kit `engine/kz.js`) + `sfx_plan.json` + `music_plan.json` → `scripts/mix.mjs` → render → mux.

Style kit `engine/kz.js`: night palette, glow, parallax hills, twinkling sky, `dude()` characters that blink/breathe/walk, round glowing `portrait()`, `pop()` (clamped: an unclamped outBack mirrors drawings for a few frames), `rings`, `burst`, flat `fire`, `yearTunnel`, circle-reveal transitions.

## revolt-1857 status

| Step | Status |
|---|---|
| Research, script (v2, simple Hindi) | approved by user |
| Voice (eleven_v4, Shivank S) | done, 478.6 s, 1075 words |
| Music (5 cues, music_v1) | done. Placed only at dramatic beats by `music_plan.json` (causes, Nana Saheb and "why it failed" stay silent) |
| Portraits | 6 public domain, see assets/portraits/CREDITS.md |
| Stills (36) | reviewed, user asked to render |
| Full render, final mux, ffprobe | done: `out/revolt-1857.mp4`, 1080x1920, 30 fps, 14402 frames, 480.07 s, -14.5 LUFS, true peak -1.2 dBTP, 136 MB. Render took 98 s on 4 workers. Frame 312.5 s byte-identical fresh vs after other frames. |

Final mux:

```bash
ffmpeg -i out/video_silent.mp4 -i mix.m4a -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/<slug>.mp4
```

The `alimiter` after loudnorm is needed: v2 came out at +2.0 dBTP with loudnorm alone (single pass does not hold the true-peak target). 0.84 ≈ -1.5 dB.

A music-only change needs `scripts/mix.mjs` + this mux, no video render.
