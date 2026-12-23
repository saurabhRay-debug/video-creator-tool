# VIDEO_RULES.md: do and don't for our code-made videos

Everything the owner has taught so far, from all series: 1857, Polity, History, Science, Space and Tribal Revolts (Oct 2026). It covers the story, motion, maps, type, colour, pictures, sound, voices, cinematic slots, notes and CMS. It also lists every mistake we made and the rule it led to.

- **Newest feedback wins.** Where a series has its own rule, the table in section 16 says so.
- **The detail lives elsewhere:** `VIDEO_LEARNINGS.md` (owner's rules, mostly Space), `CLAUDE.md`, and each series' `series_plan.md`.
- **Keep this file current:** when new feedback comes in, add it here and in those files.

---

## 1. The 12 golden rules

1. **Never an empty or still screen.** Something moves at every moment. Nothing holds still for more than about 1 second.
2. **Frame 0 already has action and sound.** The title or year slams inside the first second. A map can come after the hook, never as the first frame.
3. **Show what is being said, when it is said.** A new visual every 2–4 s, tied to the spoken words. Keywords pop on the exact word, never late.
4. **Simple story.** By the end the viewer knows what happened and why. Use one idea, about 3 names, and no side stories.
5. **Open with a strong, true fact from the episode's own topic that works as suspense.** Pose it as a mystery and answer it at the end. **The first 15 s are the sales hook** (2026-10-29): 3–4 rapid true facts in one free-flowing sentence, each with a crazy visual and a sound hit; the topic name (Hindi + English) at ~13 s, a cliff question, then the paywall at ~16 s.
6. **Every conversation is face to face in one frame.** Nobody talks alone.
7. **Every named place gets a map zoom:** India → state → district → the spot.
8. **The narration is always on top** of the music and SFX.
9. **Everything inside the safe area.** Nothing at all (type, people, objects, effects) in the top 20 % or the bottom 20 % of the frame (owner, 2026-10-29: "bottom 20% & above 20% should be safe area"). Only the plain background continues there, and it must fill the whole frame (a room's wall to the top edge, its floor to the bottom); a scene painted only inside the band shows as black bars. Bright type on dark backgrounds. Nothing small.
10. **Facts need a source.** Use safe wording when sources disagree, "कहते हैं" for legends, and never name the source book.
11. **Show the script/plan first.** Build only after the owner says "bana do". Spend credits only after that.
12. **Fix by patching**, not by re-making. Re-voice only the changed lines, keep the timing, and splice the changed frames.

---

## 2. Workflow and approvals

**Do**
- Follow the review gates: script/plan → owner OK → voice (credits) → visuals → stills checked by me → render.
- If the owner says "bana do" on a plan, build. Questions they left open get sensible defaults, and the report names each default so they can change it.
- Measure the voice length right after TTS, and fix the length before building visuals.
- Keep one recipe per series: `series_plan.md` (rules, feedback, voices, style, decision log) and `EPISODE.md` per episode (plot with times, decisions, files, rebuild commands, status, history). Update both **before** reporting back.
- Add a row to `GENERATIONS.md` for everything generated: voice, music, SFX, renders, CMS pushes.
- Keep costs low:
  - lock the script before voicing;
  - reuse the series music/SFX pack (copy, never regenerate);
  - let the TTS cache reuse unchanged lines.
- Reuse a teaser take as the next episode's first line (same voice and text = free, from the cache).

**Don't**
- Start development without the owner's OK on the script/plan.
- Re-render or re-voice the whole video for a small fix.
- Push to the CMS, or do anything outward-facing, without the owner asking.
- Read or print `.env`. Keys are loaded with `node --env-file=.env`.

---

## 3. Story and script

**Do**
- **Hook:** one strong, true fact from **this** episode's topic, shown as a fast, intense scene, then posed as a mystery and **answered at the end**.
  - Good: "1798: 30 villages slipped out of Company hands in one night."
  - Rejected: a famine hook on a side topic.
- **Open loops:** questions the viewer waits for ("उसी सड़क के लिए जंग क्यों?"), paid off on screen.
- **Explain, don't list.** Every event says why it happened and links to the line before it. Write free-flowing sentences, not staccato fragments.
- **Simple spoken Hindi:**

  | Write | Not |
  |---|---|
  | ठीक से राज नहीं चल रहा | कुशासन |
  | शहीद हो गए | वीरगति को प्राप्त हुए |
  | नेता बनिए | नेतृत्व कीजिए |

  A needed term can stay if the next sentence explains it.
- **Exam keywords in both languages, then explained:** "दीवानी, Diwani, यानी लगान वसूलने का हक़". 1770 is always "महा बंगाल अकाल, Great Bengal Famine".
- **Hard terms** get a simple meaning plus an analogy kids enjoy: inflation = popcorn, redshift = rubber band, galaxy = a city of stars.
- **A twist line in the middle** ("पर रुको…") and fun facts.
- **Recap:** "4 बातें: एक… दो… तीन… चार…", each as a number plus a picture.
- **Teaser for the next episode** (20–30 s): a strong fact, a character line, then a soft close: "ये पूरी कहानी, हम देखेंगे अगले episode में।"
- **Facts:**
  - Every fact has a source in `research.md`.
  - When sources disagree, use the safe form: "जून 1858", "फ़रवरी 1832", "लगभग डेढ़ सौ".
  - Traditional stories get "कहते हैं".
  - Never present a later artwork as a contemporary picture.
- **Violence** is stylised: smoke, fire, arrows, a falling flag, a fade to white. Give one balanced line when innocents also died.
- **Names:** say numbers as words in the voice ("अठारह सौ सत्तावन"). On screen, use digits.
- **Length:**

  | Series | Length |
  |---|---|
  | Reels | ≤ 3:00 (Space ≤ 3:00) |
  | History | about 5 min, 7 hard max ("7 minute pe boring") |
  | Tribal | 5–8 min |
  | Polity | follows the topic |

**Don't**
- Use teacher talk: "देखो / सुनो / बच्चों". The narrator is a third-person documentary voice.
- Use a slow warm-up ("चलिए…" over a long intro). People swipe.
- Put filler lines in big type: "डरो मत!", "हम कहाँ हैं?".
- Overload with names, places or long lists. Lists go on screen only, not in the voice.
- Put tricks or memory tricks in the middle of a story (History). They belong at the end.
- **Tribal:** mention exams anywhere in the story. No exam names, not even on quiz cards. No "PYQ ALERT", no locks (ताले), no "4 बातें" promise at the start.
- Name the source book, or copy its lines, anywhere the audience sees or hears it (voice, screen, notes, titles, descriptions).
- Repeat a source's factual errors (e.g. redshift "because of Doppler").
- Show gods, the Buddha, Jesus or the Prophet as faces. Use symbols.
- Write "GoI Act". Always write "Government of India Act".

---

## 4. Characters and dialogue

**Do**
- **Face to face, one frame:** both speakers stand in the same scene (a two-shot slot). The listener reacts while the other talks.
- **Nobody talks alone.** There is always a listener or a crowd: a leader with his warriors, a king facing the officer.
- **Full body**, feet visible, front-facing, alive (blink, breathe, mouth moves, mood).
- **The name tag** pops above the speaker only while they speak.
- **Kings look royal:** silk, a velvet cape with a gold edge, a jewelled turban with a plume, pearls, a sword.
- **Dialogue is simple, lively Hindi.** A British officer speaks Hindi with a British accent (George, Peter Baker, Benedict, Edward).
- **Female characters always get a female voice.** Check the pitch (> 230 Hz) before using a voice for a girl.
- **One voice per character for the whole series** (`pack/voice_library.json`).

**Don't**
- Cut a conversation into separate scenes, one person per shot.
- Use busts or close-up faces (Science: no face close-ups at all).
- Use English dialogue in the Hindi version.
- Draw a Raja in plain cloth.
- Add kid characters, "Space Didi", talking planets, or presenter/sidekick characters (Science: Dr. Tara + Golu were rejected), unless asked.

---

## 5. Motion: how things should move, and how they shouldn't

**Do**
- **Constant life:** dust, embers, mist, rain, flags, breathing people, flickering fire. Something moves in every corner, all the time.
- **Synced to the voice:** every item appears on its word. If an item must be on screen early (so the frame isn't empty), show it dim and light it up on the word.
- **New visual every ~2 s** (Tribal), or every 2–4 s (History).
- **Pop-ins** for things that appear: clamped `pop()`. **Slam** for big titles. **Rings, bursts and sparkles** on reveals.
- **Shake + sound on impacts** (shots, stamps, gates, swords, booms): one plan (`sfxList` / `sfx_plan.json`), so both land on the same frame.
- **Cards and stamps:**
  - A card (year, stamp, ROUND n) holds **at most ~1.5–2 s**, then the story moves on (the stamp lands in 0.2 s, then the army sets off on the map).
  - Every card sits **over a moving scene** (a battle, marching troops, a crowd), never a bare backdrop.
- **When the narration moves on, the picture moves on.** A long scene gets a second beat inside it.
- **The hook flows into the next scene** in one move: the hook shrinks into a map pin, an arrow lands on the place.
- **War is cinematic:** arrow volleys, muzzle flashes, fire, falling flags, speed lines, heavier shake in battles.
- **Camera:**

  | Series | Camera rule |
  |---|---|
  | Tribal, from Ep 3 | **no camera zoom on scenes**; the camera holds still and only maps zoom |
  | Science | wide scenes, slow camera moves, no punch-in |
  | 1857 (Reels) | slow drift + punch-in on key words |

- **Transitions (Tribal, from Ep 4 v2):** only simple fast fades.
  - 0.25 s crossfade between motion-graphics scenes.
  - 0.15 s fade through black at both edges of a cinematic slot, **inside** the slot.
- **A retention device per episode**, at the very top (y ≈ 62), shown only while its part runs, with the current part big and glowing:

  | Episode | Device |
  |---|---|
  | Ep 5 | open-loop chips "राज़ 1/2" |
  | Ep 6 | 3 rounds on a 17-year ribbon |
  | Ep 8 | "आग की लकीर", 6 flames that light up and then go out |
  | Ep 9 | a score, Ganga Narayan 3 : 0 Company, then † |

**Don't**
- Hold any plain card or still frame for more than ~2 s.
- Put a narrated problem on a plate over empty hills. "राजा को दिक़्क़त है" = the Raja pacing and sweating, with a thought bubble.
- Use slide or wipe transitions, or a TV frame sliding in (Tribal). They leak outside the slot and break the team's edit.
- Use an unclamped outBack as a scale: it goes below 0 and mirrors drawings (an upside-down crown, mirrored "फ़ॉलो").
- Let the camera expose the frame edges. Full-frame fills reach past them (`-300 … W+300`); the base zoom is ≥ 1.06 where the camera drifts.
- Run a lone warp, an empty circle waiting, or a warp-only chapter intro.

---

## 6. Maps

**Do**
- Use the **official India outline**, with J&K and Ladakh in full (`pack/india_official.json`), and a warm glow.
- **Zoom on every named place:** India → state → district → the spot (`tour()`), each step landing on its word.
- Mark regions with a dashed glowing border, places with a pin, a ring and a label, and the date top right.
- Use real state and district borders when zoomed in (`pack/india_states.json`). Name the neighbouring states and seas.
- Draw routes, marches (red arrows), rivers and fires on the map. Spread the labels so they don't overlap.
- End the episode with the **map of fire**: every past episode's flame stays lit.

**Don't**
- Open the video on a still map.
- Draw borders with a wrong Kashmir.
- Pile labels on top of each other (stagger them up and down).

---

## 7. Typography and layout

**Do**
- **Safe area for all main type:**

  | Format | Where type may go |
  |---|---|
  | 16:9 | x 384–1536, y 216–864 (20 % off each side, 20 % off the top, 20 % off the bottom) |
  | 9:16 | y 384–1536 (20 % off the top, 20 % off the bottom) |

  **This band holds everything, not only type** (owner, 2026-10-29, Light Ep 1): characters, objects, rays, effects and flashes stay inside it too. The top and bottom 20 % show only the plain background. (Earlier: "no typography in the top 20 % or the bottom 20 %", which replaced a 30 % margin. The engine's `SAFE` in `engine/ember2.js` still uses y 324–756 until it is changed; `engine/optics.js` has `SAFE_TOP`/`SAFE_BOT` and fades particles out at the band edges.)
- **Big type only for real terms:** GUERRILLA WAR, DIWANI, MILKY WAY. A Hindi term gets its English underneath in the same style and almost the same size.
- **Bright type on dark:** thick dark outline, tight glow, gradient plates (fire, gold, teal, royal, leaf, blood, sky), a 3D lip, sparkles and a glint on entry. Use a friendly, rounded font (Baloo 2 ExtraBold).
- **Tribal:** on-screen text mostly English. Hindi only in the Hindi version, where it reads better (hook, quotes, meanings).
- **Keyword callouts** in the centre of the safe area, or in the TV column.
- **Minimum sizes:** name-tag subs ≥ 32 px, keyword meaning 36–42, recap lines 42–48.
- Keep a heading and its sub-line close (one line gap at most).
- **On real footage, type never covers a face or the shot's subject** (owner, 2026-10-29, Early Humans Ep 1): put it in empty sky or on the ground, with no dark pads over the scene. Use poster type (Anton, white/yellow, thick black outline, hard drop shadow), all on-screen text in English (no Hindi lines or brackets), and poster-style EPISODE / NEXT EPISODE cards (yellow tag box, one white line, one yellow line). No filler captions.
- **Never one long line in small type** (owner, 2026-10-29). Split it into 2 short lines with a bigger font (≥ 50 px in reels), and pull things up into the free space instead of squeezing the rows.

**Don't**
- Use subtitles (Tribal, History-story, Science).
- Put dark font on dark (violet on purple), red text on a red tile, or a red stamp on dark blue.
- Use odd colour mixes (a pink-to-white gradient) or harsh red boxed stamps for big lines.
- Put chips, counters or speaker chips near the bottom edge. The player's seek bar hides them.
- Let two layers collide: a stamp over a callout, a callout over a face (move the figure aside).
- Leave a big empty gap between two lines that belong together.

---

## 8. Colour and look

**Do**
- **Natural colours per scene:** day = blue sky and green land, water is blue, night is dark only in real night scenes, fire is orange.
- **Bright, rich, cinematic:** deeper colours, a grade and a vignette. Not washed-out pastel, not too dark.
- **Change places all the time:** forest, village, office, palace, court, jail, tent, map, river, hills.
- **Per-playlist colour** (Tribal):

  | Playlist | Colours |
  |---|---|
  | P1 | red laterite |
  | P2 | Ghats green / Khasi rain grey |
  | P3 | Chotanagpur dusk violet + fire |

- **The Company flag** always carries the Union Jack and the "East India Company" label (red-and-white stripes alone read as the US flag).

**Don't**
- Use one palette for everything (the 1857 Ep 1 purple night everywhere).
- Put the same forest behind every shot.
- **Current Affairs reels** are the one light-theme series (owner, 2026-10-29): warm-white/sky backgrounds; type sits on solid colour plates (white on a saturated plate) or is deep ink with a white outline. Every key fact is typed big, there are no subtitles, and the tone is positive. Never name an exam.
- **Space: keep the same starfield behind every episode** (owner, 2026-10-29: "BG सबका same ही रख दिया है"). From Space Ep 6 each section gets its own background world in `engine/space.js`: `gasLimb` (a giant planet's flowing edge), `ringSweep`, `frost`, `windStreaks`, `rockField`, `comet`, `haze`, `embers`.
- Make things look "AI": plastic faces, morphing.
- **Episode posters (Space, 2026-10-29):** don't use soft light rays, lens flares or a dark ghost copy under the title; the owner called it "bakwas". Use the bold YouTube style: a sharp real frame with the subject big, a huge Anton title (white + yellow), thick black outline, hard shadow. **Title only**: no sub-line tag, no EP badge. The title's baseline sits right on the 80 % line (just above the free bottom 20 %), not in the middle. Never let a picture cover the title.
- **Thumbnails (subject tiles):** don't go cartoony or busy. Use one rich gradient, faint line art, a big English title in the centre, and low noise.

---

## 9. Pictures and the owner's footage

**Do**
- Real portraits and pictures only from verified sources (Wikimedia/Wikipedia), in framed cards.
  - Add "चित्र प्रतीकात्मक" or "बाद की प्रति" where it applies, and log the credits.
  - Motion graphics stay dominant; pictures support them.
- From the owner's videos, use **only the pictures**, as presenter-free 1.5–2.5 s cutaways mixed with motion graphics.
- **Map every source shot by frame number** (open the actual frame files), clamp each cutaway with a `max`, and check the render frame by frame.

**Don't**
- Use the presenter's voice, or show the presenter when she isn't speaking (not even faded or half hidden).
- Use source shots that are mostly giant burned-in text, or that have broken text.
- Read timings by eye from a 2 fps strip (off by 1.5 s → a wrong shot in the hook), or trust a tile index (the "orange Sun" was a blue star).
- Use an unverified picture (the "Bakht Khan" statue photo was rejected).

---

## 10. Sound

**Do**
- **BGM always low, hook included** (2026-10-29): cap the hook cue at 0.5 and other cues at 0.45, on musicBus 0.16 with duck 10 (Eye ch10). The voice must clearly lead.
- **Narration on top.** Tribal mix: `{ musicBus 0.30, sfxBus 0.28, duck 7, fxDuck 6, voice 1.2 }`. Music and SFX duck under the voice.
- **Music follows the drama:**
  - intense in action, soft under explanations;
  - a riser before turning points, a boom on the reveal;
  - sad for deaths, a hopeful swell at the end, dark for the teaser.
- **Music is clearly audible from the first frame.** Measure a cue per second (`volumedetect`) and skip its quiet intro with `offset`. Land the music's big hit on the key word (`lead` / `offset`).
- **One series motif** (D-F-G-A); each playlist dresses it in its region's instruments.
- **Every sound has a visible action on the same frame.**
- **Many small SFX** that follow the picture (100–140 per Tribal episode). Keep thunder gain ≤ 0.45.
- **Final loudness:**

  | Target | Value |
  |---|---|
  | Loudness | about −13…−14 LUFS |
  | True peak | ≤ −1 dBTP |
  | Tribal filter | `apad,loudnorm=I=-13:TP=-1.5:LRA=11,alimiter=limit=0.84` |
  | Reels filter | `loudnorm=I=-14…,alimiter=limit=0.79` |

  loudnorm alone overshoots the peak, so the limiter is always there.

**Don't**
- Let thunder or SFX cover the voice.
- Put SFX on scene changes (no whoosh, warp, swipe or zoom sound on a cut).
- Play a sound with nothing happening on screen.
- Start a cue at its near-silent intro.
- Use the same BGM loop in every episode, or a BGM that is too loud (Polity: lower, but more dramatic).

---

## 11. Voices (ElevenLabs, eleven_v4)

**Do**
- **Never use Anjali** (`Kfn3fYy8XcPyUvbTxn1H`) as the narrator (owner, 2026-10-29). The Shivank S hook voice narrates the whole episode; only dialogue scenes get other (non-Anjali) voices.
- Narrator: **Shivank S** `1Aie2uJth4C8yJFtqoIC`, track tempo 1.15 (Tribal) or 1.18–1.2 (Space). Quiz: Ranbir.
- Pick new voices from the account's list, add them to the voice library, and keep each one per character.
- To change one line of a cached run, mark the old line `cut: true` and add the new line under a second speaker key with the same voice ID. Only the new line costs credits.
- Use `pause` for the title gap and the quiz thinking time.

**Don't**
- Use the MiniMax / text-to-video clips' own audio. Characters always speak with our ElevenLabs voices.
- Use a voice that sounds wrong for the role (the rishi voice was rejected; Simran sounded male for Lakshmi).

---

## 12. Cinematic slots (the team's real-scenes version)

**Do**
- Plan about 20–35 shots per episode, **4 s or 6 s** each. A dialogue shot lasts as long as its line (≤ 8 s); a conversation shot holds the whole exchange.
- Use slot types **FULL** (whole screen) and **TV** (a 16:9 window at x 80, y 292, 880×495, with the type column on the right). Cinematic time is ≥ 25 % of the video. Every fight and dialogue is a slot.
- **My version animates every slot**, so it ships on its own (the owner A/B tests both).
- **Prompts:**
  - Always include "Ultra high quality Netflix-style cinematic shot, ultra rich vibrant color, 16:9", plus the place and period.
  - Describe characters by appearance only (from `BIBLE`). Names go only in headers.
  - One action per shot.
  - Faces from the front, clearly lit.
  - A hand-made look: dust, sweat, smoke, film grain.
- Deliver `cinematic.md/json`, dialogue stems, the character bible, TV overlays, and the CMS script (one row per scene).

**Don't**
- Use zoom in the prompts (locked-off or a short sideways track only).
- Show backs or silhouettes, or use gore.
- Make 15–28 s blocks.

---

## 13. Notes, CMS and thumbnails

**Do**
- **Notes:** two PDFs per episode (Hindi + English), as a 2–3 page A4 revision sheet.
  - A title band, two-column cards, big Noto Sans Devanagari text, one accent colour.
  - A "याद रखो" card, a trick card and practice questions.
  - (Tribal uses a handwritten-style sheet.)
- **CMS script:** one row per scene. Columns: Scene no · Voice type · Dialogue · On-screen text · Visual prompt · दृश्य में क्या दिखेगा.
  - One `epN_script.md` per episode, uploaded as `scriptFile` (`text/plain`).
  - Film only, when that's what the owner asks for: `scripts/cms_tribal_video.mjs N …`.

**Don't**
- Put images or stills in the CMS B-roll list.
- Upload as `text/markdown` (refused).
- Use the colourful "funky" notes look (rejected).

---

## 14. Technical gotchas we already hit

| Problem | Rule |
|---|---|
| outBack scale below 0 mirrored drawings | Keep `pop()` clamped |
| Collinear points made NaN normals → huge black blocks via bloom (3D) | `cut()` fixes normals; keep smoothstep(edge0 < edge1) |
| A negative radius in a gradient (fire `burn` < 0) crashed the stills | Clamp every animated size with `clamp01` |
| Captions: the active word grows 12 % | The gap between words is `space * 1.6` |
| Devanagari split into letters broke conjuncts | Never split a word into letters |
| `python -m http.server` has no Range support → the audio can't seek | Use `node scripts/serve.mjs` |
| Opening all render pages at once timed out background tabs | Open them one by one with the anti-throttling Chrome flags |
| Piping to `tail` hid a failed exit code | Check the log file |
| Word anchors that don't exist silently fall back | `--check` must show **no K: warnings**; re-check anchors after every script change |
| `beats.json` didn't match `narration.txt` | `beats.mjs` refuses; re-voice |
| Wikipedia API 429 | Wait 1.5 s between calls; take the extension from the path |
| Headless Chrome and system fonts | Use the local `fonts/` folder |
| A Blender symlink broke Blender | Use the wrapper script |

---

## 15. Mistakes we made → what the owner taught
- Overview Ch 2 v1 (2026-11-04): labels sat in the top/bottom 20 % and on faces in footage, hook visuals drifted from their words, and the 2D background was Ch 1's cartoon one → rule 9 applies to every series; footage gets only years/names/terms placed off faces; each chapter gets a new richer background.

| Where | What went wrong | Rule now |
|---|---|---|
| 1857 | Slow version ("kam motion ke saath log der tak nahi dekhenge") | Constant motion, synced to the voice |
| 1857 | Staccato "AI-generated" script | Explain why and connect the lines |
| 1857 | Bookish Hindi words | Simple spoken Hindi |
| 1857 Ep 1 | Purple everywhere, colliding labels | Natural colours per scene, a fixed layout grid |
| 1857 Ep 2 | Draft didn't connect to Ep 1 | Read the last episode; pick up its cliffhanger |
| 1857 | Red-white stripes looked like the US flag | Union Jack + label |
| Polity Ep 1 | Too pastel, BGM too loud | Cinematic deeper colours, lower but more dramatic music |
| Polity Ep 1 | A female voice sounded male | Check pitch > 230 Hz |
| History | 3D diorama unappealing, story too hard, bad rishi voice, tricks in the middle | Simple colourful story, several good voices, tricks at the end |
| History | Subtitles, slow plain scenes | No subtitles; a new shot every 2–4 s |
| History Ep 10 | Too much information, too dark | Fewer items, each with a tiny hook; brighter colours; some real pictures |
| History | The book's name / copied lines | Never name the book; our own words |
| Science | Presenter characters, subtitles, face zooms | No presenters, no subtitles, wide calm camera, female narrator |
| Space | Kid character, slow warm-up, end quiz, follow button | Documentary, straight to the point, recap instead of a quiz |
| Space | Presenter's voice; silent presenter shots | Only pictures from the footage, our narrator |
| Space Ep 2 | A wrong burned-in-text shot in the hook ("फाड़ दिया") | Map frames by number and check frame by frame |
| Space | Filler in big type, dark-on-dark, odd gradients, harsh red stamps, a counter at the bottom | Terms only, bright on dark, the safe zone |
| Space | Music near-silent at the start; whoosh on every cut; sounds with no action | Audible from frame 0; no scene-change SFX; every sound has a visible action |
| Tribal Ep 1 | Too complex, English dialogue, "PYQ ALERT", teacher tone, famine hook | Simple story, Hindi dialogue, documentary narrator, a hook from the episode's own revolt |
| Tribal Ep 1 | Thunder too loud, keywords late or missing, locks, half-explained PYQ, busts | Narration on top, keywords on the word, no locks, full body |
| Tribal Ep 2/4 | Dialogue in separate scenes, places without maps, slide transitions leaking out of slots | Face-to-face two-shots, a map zoom per place, fades only |
| Tribal Ep 6 | Still map for the first 2 s; "Raja has a problem" as a plate on hills; a 4 s stamp card; cards over bare backdrops | Action at frame 0, show problems with people, cards ≤ 2 s over moving scenes |
| Tribal Ep 6 | Raja in plain cloth, a leader talking alone, a stretched scene, the hook as a separate clip, small type, a hard teaser line | Royal dress, always a listener, a second beat, a flowing hook, ≥ 32 px, a soft teaser ending |
| Tribal Ep 8 | "KOL" stamp under the keyword callout; keyword over Manki's face | No two layers in the centre; move figures off the callout line |
| Thumbnails | Cartoony, busy, Hindi pill | Clean premium gradient, faint line art, an English title |
| CMS | Images in B-roll, `text/markdown` | Script file only, `text/plain` |
| Fixes | Re-making whole videos | Patch the changed parts; don't spend credits again |

---

## 16. Rules that differ per series

| | 1857 (Reels) | Polity | History-story | Science | Space | Tribal Revolts |
|---|---|---|---|---|---|---|
| Format | 9:16 | 16:9 | 16:9 | 16:9 | 9:16 | 16:9 |
| Length | 2–2.5 min | by topic, 3–6 | ~5, max 7 | — | ≤ 3:00 | 5–8 |
| Language | simple Hindi | easy Hinglish, book terms in English | simple Hindi story | very simple | simple Hindi + analogies | Hindi voice, mostly English type |
| Subtitles | viral captions | — | none | none | — | none |
| Camera | drift + punch-in | — | — | wide, slow, no zoom | — | no scene zoom (maps zoom) |
| Characters | flat + portraits | Lakshmi (student) | several voiced | none (cameos only) | none | many, face to face |
| Quiz | — | 5 questions + tricks | timed quiz + trick at the end | quiz | **no quiz**, "याद रखो" | 4 practice questions, no exam names |
| Ending | cliffhanger + follow | cliffhanger | next heading | cliffhanger | teaser + NEXT card, no follow | 20–30 s teaser, soft close |

**English Grammar reels (owner, 2026-10-29):** 9:16, ≤ 3:00, 3–4 rules per reel. The voice is easy Hinglish (Hindi explanation, English terms and example sentences), the type is English. Every rule is acted out as an animated scene ("full animation se samjhana, show things"); a sentence never sits on a bare board. A timed Spot-the-Error quiz (3 questions, 5 s each) ends every reel. No exam names.

---

## 17. Checklist before handing a video over

1. The script is OK'd by the owner (or the "bana do" defaults are listed in the report).
2. `research.md` has every fact; no book name anywhere.
3. `render.mjs --check`: all beats draw, **no K: / word warnings**.
4. Stills about every 3.5 s, tiled and **looked at**. Check for:
   - empty or still moments; cards over bare backdrops;
   - type outside the safe area; type under 32 px; dark on dark; overlaps;
   - a talker without a listener; a named place without a map;
   - keywords late or missing; busts instead of full body; a plain-cloth Raja.
5. Every fixed scene is re-checked in stills.
6. Mix: music audible from frame 0, voice on top, no SFX on cuts, every SFX has an action.
7. The render: −13…−14 LUFS, peak ≤ −1 dB, 0 black frames, the length as planned.
8. Team files: `cinematic.md/json` + stems; chapters.
9. `EPISODE.md`, `series_plan.md` (decision log), voice library and `GENERATIONS.md` are updated.
10. The report says honestly what was **not** checked (e.g. "audio not listened to").
- Never open with a recap of the last episode; connect straight in. Story-style, very easy words, every point kept (owner, 2026-11-02).
- **Fixed label spot on every clip → type on faces** (Modern History Ch 4, 2026-11-05). Pick each clip's label spot from its first, middle and last frame; map headings never over pins; frame 0 starts with a big hit + full BGM; intro title music not louder than the voice parts.
- **English voice quieter than Hindi → music/SFX too loud in EN** (Modern History Ch 4, 2026-11-07). Same mix settings are not enough: measure both voice.mp3 files (ebur128) and set `voice` gain in the EN mix.json so EN voice = HI voice level before mixing.

- **2026-11-09 (Modern History Ep 3):** no label-on-a-still shots (always animated action); no fake drawn objects on real photos; BGM + SFX from 0 s with no gap (measure cue heads and tails, join loud parts with overlaps, ambience under every shot); gunfire, cannon and slide transitions where the story has conflict.
- **2026-11-09 (Modern History Ep 3 v3):** direct cuts, no slides. No drawn characters or objects on real maps or pictures.
- 2026-11-09 (Modern History): structure from `videos/modern-history/Video_Structure_Guide.pdf`; no video over 10 min, ever; new format = 2-min HTML preview first, render only after the owner's OK.
- 2026-11-09 (Modern History): no split screen or white card and no previous-video recap; type on top of a full-frame visual; act out every line; BGM clearly audible throughout, under the voice.
- 2026-11-09 (Modern History): card straight into overview; voice tempo 1.2 with quick cuts; picture explains on the word; epic BGM.
- Shorts (2026-12-05): on-screen type English only, key words only (names, dates, numbers, terms); no Hindi chips, no role sub-lines, no filler.
