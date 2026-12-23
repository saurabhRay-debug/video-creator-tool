# VIDEO_LEARNINGS.md: rules from user feedback (read before making any video)

These rules come from the owner's feedback on real renders, mostly the Space series in Oct 2026. They apply to **every series** made in this repo. When new feedback comes in, add it here too, in the section it belongs to, with the date.

---

## 1. Screen layout (9:16 Reels / Shorts)

**Do**
- **Update (owner, 2026-10-29): no typography in the top 20 % or the bottom 20 % of the frame**, in every format (9:16: y 384–1536; 16:9: y 216–864, x 384–1536). This replaces the 30 % bottom margin below.
- Keep all type between **y = 384 and y = 1344** on a 1080x1920 frame.
  - The **top 20 %** is never used for type.
  - The **bottom 30 %** is never used for type: the app's own UI sits there.
- **Everything stays inside the safe zone, not only text** (owner, 2026-10-29): characters, objects, rays and effects too. The top 20 % and bottom 20 % (y < 384, y > 1536) show only the plain background. **But the background itself always fills the whole frame** (owner, 2026-10-29, Light Ep 1 at 0:32: "ऊपर black-black आ गया… बकवास लग रहा है"): a room's wall runs to the top edge and its floor to the bottom edge. Never paint a scene only inside the band, or it shows as black bars.
- Before a render, check the stills with two lines drawn at y = 384 and y = 1344.
- Keep a heading and its sub-line close together, with one line gap at most.

**Don't**
- Put chips, counters, labels or captions near the bottom edge, e.g. a "गिनती: 12" counter at y = 1650.
- Leave a big empty gap between two lines that belong together.

## 2. Typography

**Do**
- Use **big headings only for real terms**: GALAXY, SPIRAL, MILKY WAY, BLACK HOLE, LOCAL GROUP, SUPERNOVA…
- When a term is in Hindi, put its **English in brackets underneath, in the same style and almost the same size**, e.g. "दूधिया पट्टी (Milky Way)".
- Use a thick dark outline and a tight glow, so letters stay crisp on any background.
- Use **bright colours on dark backgrounds**: white top with a light cyan, gold, pink, green or lavender bottom.
- For a term with a meaning, write the term big and the meaning under it in white, e.g. "CLUSTER" over "= शहर".

- **Type never covers a face or the main subject of a shot** (owner, 2026-10-29, Early Humans Ep 1). Put it in the empty sky or on the ground, check every still for a hidden face, and use no dark pads that black out the scene. Poster type (Anton, white/yellow, thick black outline, hard drop shadow) reads on footage without a pad.
- **On footage series, all on-screen text is English** (owner, 2026-10-29, Early Humans): MONKEYS · APES · HUMANS, LONG CHILDHOOD, 24 MILLION YEARS AGO, 3,600 PAGES. No Hindi lines and no Hindi brackets; a short English meaning under a term is fine.
- Episode intro and NEXT cards: poster style (yellow tag box "EPISODE 1" / "NEXT EPISODE", one white line, one yellow line, Hindi line under them). The owner called the serif fire-glow version "बकवास".

**Don't**
- Turn filler lines into big type: "रात का आसमान…", "डरो मत!", "अकेली नहीं!", "एक दैत्य!", "हम कहाँ हैं?", "Don't worry", "Not alone".
  - Drop them, or make them a small caption (~62 px). An uncluttered screen looks better.
- Add filler captions to footage: "करोड़ों साल पुरानी विरासत", "पहचान", "माँ-बाप के सहारे, और लंबा" (owner, 2026-10-29: "typo की जरूरत ही नहीं").
- Use **dark font on a dark background**: dark violet on purple, or a red stamp on dark blue.
- Use odd colour mixes, e.g. a pink-to-white gradient for MILKY WAY, or "CLUSTER = शहर" in one cyan line.
- Draw boxed "stamps" in harsh red, like the "हज़ारों साल!" box. Use a clean bright headline instead.

## 3. Using the user's own footage

**Do**
- **Mix motion graphics with the user's footage.** A purely motion-graphics episode was judged "अच्छा नहीं" (Space Ep 4 v1). When a source video exists, cut 6–8 of its presenter-free shots in at matching moments (the Sun, Earth, Jupiter…).
- Use **only the pictures** from the user's videos. The narration is always our own voice.
- Use shots without the presenter, as fast cutaways of 1.5–2.5 s: a white flash in, a zoom-through out.
- **Map every source shot by frame number** before using it:
  - Tile every 15th extracted frame (tile i = i × 0.5 s).
  - Write the clean ranges and the ranges with burned-in text into EPISODE.md.
  - Clamp every cutaway with a `max` source time.
- After rendering, check the first ~12 s and every cutaway **frame by frame**.

**Don't**
- Use the presenter's voice. The owner calls it bad.
- Show the presenter if she isn't speaking, even faded or half hidden.
- Use source shots that are mostly giant burned-in text ("80+ GALAXIES", "200–400 BILLION STARS"). Make our own motion graphics instead.
- Show broken burned-in text from the source ("Net Sloomagsion", "Hubbl…").
- Read source timings by eye from a 2 fps strip. It was off by 1.5 s and put a wrong shot in the hook.
- Trust a tile index alone. Open the actual frame files (`f_0151.jpg` etc.) for every range you use, and write down what each one shows. In Ep 3, "5.0 s = orange Sun" was really a blue star; the Sun was at 6.0 s.

## 4. Story, pace and learning

**Do**
- Start the hook **from frame 0**, straight on the topic, with something moving and sounding.
- **Frame 0 is the thumbnail** (owner, 2026-10-29: "why this white box"). Never open on a white fill or a white rectangle. A flash is a round glow over the real picture, and the main object is already visible at frame 0. No rectangular white flashes anywhere.
- **The first 15 s are the sales hook** (owner, 2026-10-29): they decide whether people subscribe. Use 3–4 rapid, true, surprising facts (one every ~3.5 s), each with its own crazy motion-graphics moment and a music/SFX hit, then explode the title in. Use a high-energy hook music cue, loud from frame 0. Say the hook as one free-flowing sentence; reveal the topic name (Hindi + English, e.g. "प्रकाश, यानी Light") at ~13 s, then a cliff question; the **paywall** comes at ~16 s, so the viewer wants the rest.
- Give every hard term a **simple Hindi meaning plus an analogy kids enjoy**:
  - inflation = popcorn
  - redshift = rubber band
  - dark energy = an unseen hand pushing
  - galaxy = a city of stars
  - local group = मोहल्ला → cluster = शहर → supercluster = देश
  - galaxy shapes = चकरी, अंडा, बेढंगी, lens
- Write the narration **free-flowing**: connected sentences that explain the why (e.g. "hydrogen के परमाणु जुड़कर helium बनाते हैं"), not a chain of short fragments. Keep it a little deeper than a kids' list, but still simple.
- Show a **process as a diagram**: the term big on top (e.g. GRAVITY), and an animation that keeps doing the action (arrows marching inward into a shrinking cloud). A label alone is not enough.
- Make the main object big and its look-alike small beside it: a big elliptical galaxy with a small egg, not the other way round.
- Add a **twist line** in the middle ("पर रुको! ये धमाका नहीं था…") and fun facts (the Sun's last lap = the first dinosaurs).
- End with a fast **"याद रखो" recap** of 4–5 terms, as compact cards, not a quiz.
- End every episode with a **suspense teaser for the next one**:
  - a question → "नहीं!" → a quick visual story → a cliffhanger "?"
  - then a clean NEXT EPISODE card: kicker, Hindi title, English line, stage icons.
  - Say the next topic's name out loud.
- Keep length **≤ 3:00**. Measure the voice right after TTS, and cut words or raise the tempo (≤ 1.2) before building visuals.

**Don't**
- Use a kid character, a "Space Didi" framing, or talking planets and characters, unless asked. The owner found them odd.
- Use a slow warm-up ("चलिए…" over a long warp). People swipe away.
- Put a quiz with a timer at the end. It breaks the story.
- Add a follow button.
- Leave **any second empty**: a lone warp, a lone caption, or an empty circle waiting for content. Something must move and fill the stage at every moment.
- Repeat a source's factual errors. Example: redshift of distant galaxies is not "because of the Doppler effect". Check facts and use safe ranges (Milky Way: 100–400 billion stars).

- **Mughal Decline brief (owner, 2026-10-30, 16:9, 6–7 min episodes):** a new scene every ~3 s; **direct cuts, no slides** (a self-contained full-frame shot, so a real picture can replace it cleanly); gentle camera pan/truck but **no zoom**; semi-realistic painted 2D, "zyada cartoon nahi"; full-body characters; a face-to-face two-person dialogue inside 20–30 s; crazy factual hook; revision questions, then the next episode's hook at the end; real web pictures allowed; ultra-rich vibrant grade; BGM low from the start; deep narrator. Recipe: `videos/mughal-decline/series_plan.md`.
- **Correction (owner, 2026-10-30, Mughal trial v1 "bahut bekaar"): a new shot every 2–3 s was too fast.** Cut only where the story needs it (most shots 4–8 s); every shot acts out the spoken line; type only for key terms, held ≥ 2.5 s so it can be read; no filler type ("1 EMPIRE", "FROM INSIDE", "EMPTY TREASURY"); the script must be an easy, connected story.
- **Then (owner, 2026-10-30, Mughal trial v2): 4–8 s shots were "bahut slow, boring".** The sweet spot is ~3 s shots (2–4 s) with **slide transitions**, and constant motion-graphics movement in every shot (rotating rays, light streaks, drift, particles, characters acting). The quiz comes at the very end, after the next-episode hook.

## 4a. Backgrounds

- **Change the background with the topic** (owner, 2026-10-29: "BG सबका same ही रख दिया है"). Every episode and every section needs its own world behind the action, not the same starfield and nebula each time. Example, Space Ep 6: Jupiter's flowing cloud horizon under the Jupiter part, Saturn's rings sweeping across the Saturn part, an orange haze for Titan, frost for the icy teaser. Ep 7: frost, Uranus's aqua horizon, Neptune's wind streaks, a drifting rock field, passing comets, the dust disk, lava embers.
- Keep these layers dim (alpha 0.3–0.6) and mostly in the lower or side part of the frame, so the foreground diagram and the type stay clear.
- The layers live in `engine/space.js`: `gasLimb`, `ringSweep`, `frost`, `windStreaks`, `rockField`, `comet`, `haze`, `embers`. In `video.js`, each `MOODS` row is `[from, to, tint, nebula colours, layer]`.

## 5. Sound

- **BGM is always low, the hook included; the voice is always the loudest thing** (user, 2026-10-29, Eye ch10). The hook cue had been loud on purpose (gain 0.85); now every cue is capped (hook ≤ 0.5, others ≤ 0.45) on musicBus 0.16 with duck 10. "Audible from frame 0" still holds, but quietly.
- **No Anjali voice** (`Kfn3fYy8XcPyUvbTxn1H`) for narration (user, 2026-10-29: "बहुत बकवास voice"). Use the deep male hook voice, Shivank S, as the narrator all the way through. Only real conversation scenes get other voices, and never Anjali.
- **Background music must be clearly audible from the very first frame** (user, 2026-10-29). Never start a cue at its quiet intro: measure the cue per second first (`volumedetect`). `sp_wonder` is near silent for its first 6 s, so start it at offset ≥ 30 (its full part begins ~36 s). The same goes for any later placement.
- **Every sound must have a visible action on the same frame** (user, 2026-10-28). If an item is shown early (so the frame isn't empty), make it dim and let it light up, jump or ring on the word where its sound plays.
- **No sound effects on scene changes** (user, 2026-10-28): no warp, whoosh, swipe, swirl, zoom, slide-whistle or buzzer when a scene or beat changes or a cutaway starts. They sound odd. Keep sounds only on real moments: a boom on an explosion, a slam on a term heading, a pop or ding when an item appears, twinkles, a heartbeat. A camera shake can stay without its sound (set the cue's gain to 0).
- One documentary narrator: Shivank S, eleven_v4, tempo 1.18–1.2.
- Place the music's big hit (boom) exactly on the key word: find the hit time in the file, then use `lead` / `offset`.
- To change only one line of a long cached voice run:
  - mark the old line `cut: true`;
  - add the new line under a second speaker key with the same voice ID.
  - Only the new line is paid for.

## 6. Checklist before handing a video over

0. After any script change, check **every** word anchor (`A(beat, word)` in video.js, and the sfx_plan words) against words.json. `render.mjs --check` only warns about anchors that are read when the page loads.

1. `render.mjs --check` passes with no word warnings.
2. Stills every 3 s, tiled with the safe-zone lines. Look for: type outside 384–1344, empty frames, dark-on-dark text, filler in big type.
3. Every cutaway range checked frame by frame. No presenter, no burned-in text.
4. Length ≤ 3:00, about -14 LUFS, true peak ≤ -1.5 dBTP, 0 black frames.
5. `series_plan.md` and `EPISODE.md` updated with the feedback and the decision log, and a row added to `GENERATIONS.md`.

## Modern History trial 1 feedback (owner, 2026-10-31)
- **British characters are always shown in red** (red coats), in Flow prompts and in our drawings.
- **Don't fill the video with realistic footage.** Realistic Flow clips only for story moments; every explanation is motion graphics (maps, icons, meters, relays). Roughly half and half.
- **Keep the Mughal-reel look** (`videos/mughal-decline/trial`): ~3 s shots, **slide transitions with speed lines** (owner: "slide wala"), drift, glowing EN term + Hindi line under it, chips, rays, streaks. Remotion + plain captions + direct cuts looked "not crazy".
- **Episode intro card after the hook** (EPISODE N chip, big year/title, Hindi title line).
- **Quality:** never use Flow's grid preview file (720p ~3 Mbps). Download through the tile menu → **1080p Upscaled** (`scripts/flow/download.mjs`).
- Trials are **1 minute** max.
- **Mix (owner, 2026-10-31, after trial 2):** realistic Flow footage only **20–25 %** of the runtime; the other 75–80 % is motion graphics in the Mughal-reel style, made even better. Stills may come from Nano Banana 2.1 (0 credits) or Google/Wikimedia images (owner handles rights; never show a later artwork as contemporary). Animate stills with our camera moves.
- **Type (owner, 2026-10-31):** very little on-screen text, only the important terms. **One language per term, never EN + Hindi together** (default English, per the footage-series rule). Look stays the Mughal-reel term (Anton, white→gold gradient, dark outline, glow, sparks).
- **Flow speed (2026-10-31):** send all Flow jobs at the start, one by one ~30 s apart (a burst made 4 of 10 fail), and build motion graphics while they render. Fetch finished clips straight from the grid with `scripts/flow/fetch_src.mjs` (720p original, seconds per clip); the editor's "1080p Upscaled" menu is slow and flaky by script. Keep a scene-ordered `flow/INDEX.md`.
- **Re-edit feedback (owner, 2026-10-31, Ch1 Ep1 v1):** drawn scenes all had the same dark rays background, ran too long and had no camera movement → now every drawn scene has moving Flow footage behind it (darkened, tinted), no shot longer than ~2.7 s without a punch-in cut + flash, constant drift/zoom. Numbers on their own glowing digit tiles. **Hindi version: pure Hindi labels (व्यापारी, शासक, एकाधिकार…); English version: English labels, English VO, English Flow dialogue.** Text placed away from faces and in varying spots. Dialogue clips play 1.12× (they felt slow). Battle clips get cannon SFX + flashes. Intro card gets a louder music hit. Use Flow text-to-video for realistic shots; images only for a special object.
- **Script language (owner, 2026-11-02, Modern History Ch1 Ep2 v1):** never open an episode with a recap of the last one ("पिछली बार हमने देखा…"); connect straight into the new story. The hook must be clear in one listen. Write like a story told to a friend: short sentences, everyday words, each line follows from the one before, every term explained on the spot, and no point dropped.
- 2026-11-04 (Modern History Overview): never frame narration as "kahani" or carry a made-up analogy (e.g. empire = big house) through a script; talk straight on the topic, easy and connected.
- 2026-11-04 (Modern History Overview Ch 2): no text in the top 20 % or bottom 20 % of the frame; on footage only important text (years, names, key terms), never on faces; hook visuals must land exactly on their word; every chapter gets a new, richer 2D background, never the previous chapter's.
- 2026-11-04 (Modern History Overview Ch 3): never start a hook with a number or date as the first words; open on a person/scene, bring the year in after a few words. When a chapter is too big for the time limit, keep one clear thread (each part leads to the next) and fewer names/numbers in the voice; extra names go on screen only, so the story is understood in one watch.
- **Hook SFX must never cover the VO** (owner, 2026-11-05, MHO Ch 1 hook): with 50+ effects, keep the SFX bus low (~0.16) and duck it hard under the voice (fxDuck ~8); the voice must sit clearly on top.

- 2026-11-05 (Modern History Ch 3 hook): text on realistic footage must never sit on the main subject; keep only one key number at the side. No letterbox bars, always full frame. Music under the voice must stay lower than the voice even at the climax. Before a chapter title: heavy "dham… dham…" hits + a giant boom, then fast loud title music; never a silent or black card. Mixer bug fixed: music/SFX after the last word used to be cut (scripts/mix.mjs now pads the voice).
- 2026-11-05 (Modern History Overview Ch 4): one fixed label spot for all clips put type on faces again → choose each clip's label spot from its first, middle and last frame (subjects move); map headings never on top of pins or place names; the very first frame starts with a big hit + full BGM (epic start); the intro title music sits near voice level, not above it.
- 2026-11-07 (Modern History Overview Ch 4): the English video must sound exactly like the Hindi one (same BGM/SFX balance). Aaditya EN voice comes out ~7 dB quieter than Shivank HI → always match voice loudness with the mix.json `voice` gain before mixing.
- 2026-11-07: English and Hindi versions must have the same voice-to-music balance. Measure both voice.mp3 levels; boost the quieter voice with mix.json "voice" before mixing (Aaditya EN ≈ 6 dB under Shivank HI).

- **EN voice quieter than HI (2026-11-07):** same mix.json gave EN "too much BGM/SFX". Always match the EN voice loudness to the HI voice (measure both with ebur128, raise EN `voice` gain by the gap) before mixing.

- 2026-11-09 (Modern History Ch 1 Ep 3 v2, owner: "bahut bekaar, boring"): a picture or map with only a label on it counts as boring. Every shot needs real animated action (characters moving, ships, guns, coins, things being built). Real photos are welcome but must look real: drawn fake objects on top of a real photo look cheap; show the actual thing (real pepper on the vine, real-texture peppercorns).
- 2026-11-09 (same): BGM and SFX start at 0 s and run through the whole video without one gap; levels stay as they are. Measure every music file per second first: generated cues have silent heads and tails, and a cue can end before its placement does (music stopped at 6:38 and gaps of ~13 s in v2). Use only the loud part and join with overlaps; keep a low ambience under every shot.
- 2026-11-09 (same): "crazy" for history episodes = gunfire, cannon, blasts and fast slide transitions wherever the story has conflict; solid motion graphics, no faint see-through overlays.
- 2026-11-09 (Modern History Ch 1 Ep 4 v1, owner): a full-screen web picture or painting with a label is not a scene. Web pictures go in a round frame on a running 2D scene. Halve SFX and BGM when the voice is not clearly on top (measure mix against voice per section). Characters must have human proportions, a different face per person, and act out each line (walk, run, aim, fight, fall); the same flat face on every figure was rejected. Hindi and English must match.
- 2026-11-09 (Modern History Ch 1 Ep 4, owner): the quiz comes before the next-episode hook and card (overrides "quiz at the very end" for this series). No Flow from now on in this series; maps drawn in code, never from the web; web pictures only where important; backgrounds and ground keep changing; fights shown as strong animation.
- 2026-11-09 (Modern History Ch 1 Ep 3 v3, owner): shots change by direct cut, never a slide. Never put a drawn character or drawn object on top of a real map or picture (cartoon king on the old map): show the real picture on its own (or inside a drawn prop such as a book) and keep drawn scenes fully drawn.
- 2026-11-09 (Modern History Ch 1 Ep 5, owner): follow `videos/modern-history/Video_Structure_Guide.pdf` for the episode order; keep the approved look, new BGM and SFX each episode, both low from 0 s. No video over 10 minutes, ever. For a new format, first give a 2-minute demo as an HTML preview, never a render, and render only after the owner's OK.
- 2026-11-09 (Modern History Ch 1 Ep 5 demo v1, owner): the guide's split screen and white card were rejected. An overview runs on a full-frame visual, with the type at the side on top of it. No previous-video recap. Every spoken line must be acted out on screen; people standing with a label is boring. BGM must be clearly audible through the whole video, under the voice. Normalise the preview mix to about -14 LUFS so it sounds like the final.
- 2026-11-09 (Modern History Ch 1 Ep 5 demo v2, owner): intro card goes straight into the overview, nothing between them. Pace too slow at tempo 1.12: use 1.2, short pauses, quick cuts. The picture alone must explain what is happening at the moment of the word. BGM is epic, audible throughout, under the voice.

- (Modern History, 2026-11-10) "In this video you will learn" = full-frame visual + white rounded card on the right, numbered colour circles, coloured title + small grey line. Feel-good warm colours (avoid teal/green-looking skies), smooth crossfades, story so easy a listener understands without the picture.
- (Modern History, 2026-11-10) End of episode: recap → next-episode hook (story + suspense question from the next episode's book pages) → next-episode intro card centred (same as our own intro card) → quiz. BGM: normalise every cue to the same loudness, keep it ~11 dB under the voice. Never draw a scene's captions under a side card.
- (Modern History, 2026-11-11) No picture caption ("चित्र प्रतीकात्मक") under images; no ring on intro cards; every caption inside y 216–864 (16:9) in HI and EN, checked with one still per shot; side list card grows row by row.

- 2026-12-02 (IG-1 shorts, Sambhaji v1, owner): no zoom in/out on Flow clips (punch-in on every cut read as "zigzag zoom"); type in Modern History style, small, only in empty space, never on a face or main subject; no 3D tilt maps, use the flat Modern History map; "क़ैद" must show a ring of soldiers, "युद्ध" must show a full battle, an army number must show a real army; when a line names an event (शहीद), show it (symbolic, no gore); no subscribe/like graphic.
- (2026-12-04, IG-2 002 PM map reel) No blinking: no white flashes on every cut or in the hook; neon chips without flicker. Cut-out people must have smooth edges: clip them to our own map outline and draw our coast line over the edge, never show a jagged mask edge. "Our map" = the PoK-series relief map (DEMIS relief + orange India plate), not a dark satellite map.
- (2026-12-04, IG-2 002) SFX: no sparkle on every cut and no big slam/boom on each chip — owner calls it cringe. Keep hits few and soft (whoosh ~0.16, slam ~0.14, sfxBus ~0.22). End on the content line, then CTA; no slogan tail unless asked.
- 2026-12-05 (shorts, owner): on-screen type in English only, only important words (name, date, number, key term). No Hindi chips, no role sub-lines, no filler type.
