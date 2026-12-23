---
name: science-episode
description: Make one episode of the Hindi science study series ("विज्ञान · जीव विज्ञान", videos/bio-ch8/epN) from the user's book page photos, end to end: script as lines.json, multi-voice ElevenLabs voice, a colourful 3D cartoon world (engine/cartoon.js + engine/scikit.js), word-timed facts as objects, a 5-point checklist, quiz, music and SFX, render, the two study-notes PDFs (Hindi + English) and the CMS push. Use it when the user asks for the next science/biology episode, a remake of one, notes for one, or anything in videos/bio-ch8.
---

# Science series · one episode

Series plan: `videos/bio-ch8/series_plan.md`. Done: Ep 1 `ep1/` (जीव विज्ञान), Ep 2 `ep2/` (जीव विज्ञान की कुछ शाखाएँ), Ep 3 `ep3/` (जीव विज्ञान के प्रमुख नियमों/सिद्धान्तों के प्रवर्तक). Next: Ep 4 जीवधारियों का वर्गीकरण. Build the next one by copying the latest episode's layout.

## Rules from the user (do not break)

- **Title = the book heading, word for word** ("title as per book content"). One heading = one episode. The outro names the **next heading in book order**.
- **Never name the source book** or copy its lines, in the video, notes, descriptions or CMS.
- **16:9 YouTube**, 1920x1080, 30 fps. Length follows the topic (Ep 1 4:50, Ep 2 7:12).
- **Feel-good documentary for kids and beginners.** "Bachche ko bhi samajh aa jaaye." Very simple spoken Hindi (Devanagari), English terms kept in Latin letters and explained with "यानी". Break every idea into small steps, link each line to the last.
- **No presenter or sidekick on screen** (Dr. Tara and Golu were rejected). **No bottom subtitles.** **No face close-ups or punch-in zoom**: wide scenes, slow camera moves *through* the scene.
- **Multiple voices, and make it lively.** One calm female narrator explains; a deep voice does the hook, the quiz questions and the cliffhanger; scientists and creatures get short in-character lines in their own voices (Lamarck, Treviranus, Aristotle; a bee, a snake, a talking plant). A little humour, never silly.
- **Strong hook first**, then a classic intro card: series line, "एपिसोड N" pill, the title wiping in.
- **"आज के 5 पॉइंट" checklist**: shown big after the intro; slides in and ticks each point the moment it is clear ("…पॉइंट क्लियर"); dots in the HUD fill; the recap lights each row as it is said. The viewer must always know which point they just learned.
- **Key facts as big highlighted typography and as objects** (counters roll to the number on its word, blocks join, crowns drop, a word tile splits into prefix + ending with Hindi meanings). Memory tricks as a yellow pill.
- Exam traps get a **VS card** (e.g. Pisciculture पालना vs Ichthyology पढ़ना).
- End: recap → quiz (5 questions, 4 options, timer, answer turns green) → "कमेंट में स्कोर" → cliffhanger → next-episode card + follow.
- Facts: book values are shown as the exam answer; if sources disagree, say "exam में यही पूछा जाता है" and note it in `series_plan.md` (⚠ list).
- Female characters always get female voices.

## Voices (ElevenLabs, `eleven_v4`, `voices.json`)

| role | voice | id |
|---|---|---|
| narrator (female) | Anjali – Friendly EdTech Teacher | `Kfn3fYy8XcPyUvbTxn1H` |
| deep (hook, quiz, cliffhanger) | Shivank S | `1Aie2uJth4C8yJFtqoIC` |
| Aristotle (echo fx) | Sanjay – Mature Hindi Storyteller | `PboFIQ6kckfADmG3UQYF` |
| Lamarck (accent) | George | `JBFqnCBsd6RMkjVDRZzb` |
| Treviranus (accent) | Bill | `pqHfZKP75CvOlQylNhV4` |
| bee | Simran – Bright | `TRnaQb7q41oL7sV0w6Bu` |
| snake | Bunty – Funny Best Friend | `7b9mYhmnp0y2qSH1FnBL` |
| water plant | Roopa – Bright | `gG1NcqH2SGgJqd3cMAHV` |

Numbers as words in the text. Quiz answers use `"pause": 3–4` in `lines.json`. Keep cost low: write the final script once, then run the voice once.

## Pipeline

1. `mkdir -p videos/bio-ch8/epN/{sfx,music}`; copy `ep1/sfx/*.mp3` and `ep1/music/*.mp3` (series pack: s_open, s_lab, s_quiz, s_outro; don't regenerate).
2. Write `lines.json` ({beat, speaker, text, pause?}) and `voices.json`.
3. `node --env-file=.env scripts/dialogue.mjs videos/bio-ch8/epN` → `node scripts/beats.mjs videos/bio-ch8/epN`.
4. `video.js` on `engine/cartoon.js` (stage, sets/rigs, `cast()` characters with painted faces, `perform()` acting, `playShots()` with 6-frame dissolves, counters) and `engine/scikit.js` (props, `introCard`, `checklist`, `termChip`, `wordSplit`, `vsCard`, `speakerTag`, `quizCard`, `branchBoard`, `nextCard`, `hud`). Time everything with `T(beat, word)`. `setSize(1920, 1080)` first.
5. `sfx_plan.json` ({beat, word?, nth?, offset?, sfx, gain, shake?}) and `music_plan.json`.
6. `node render.mjs bio-ch8/epN --check` (no warnings) → stills → look at every grid, fix overlaps (cards over faces, side panel over chips, tiny 3D text) → `node scripts/mix.mjs` → `node render.mjs bio-ch8/epN --workers 4` → mux (-14 LUFS, `alimiter=limit=0.79`) → black-frame scan.
7. Notes: `notes.html` + `notes_en.html` → `node scripts/notes.mjs videos/bio-ch8/epN epN_notes_hi notes.html` (and `_en`). Format: title band, key card, one full-width card per group with rows "term | meaning 💡 trick", traps, two stills, trick card, 8 practice questions.
8. Log a row in `GENERATIONS.md`.
9. CMS (only when the user asks): add the episode to `videos/bio-ch8/cms_content.json`, then
   `node --env-file=.env scripts/cms_push.mjs videos/bio-ch8 --episode N` (add `--dry` first) and
   `node --env-file=.env scripts/cms_upload.mjs videos/bio-ch8 --episode N` (video → videoHi + video, Hindi PDF → notesHi, English PDF → notes), then
   `node --env-file=.env scripts/cms_broll.mjs videos/bio-ch8 --episode N` (every `qa/still_*.png` as a JPEG + the contact sheets → the episode's B-roll list, with `t`, beat and scene note). Then the script document: add the episode's `make` map (how each scene range is built) next to `scenes` in `cms_content.json` and run `node --env-file=.env scripts/cms_scriptmd.mjs videos/bio-ch8 --episode N` (writes `epN_script.md`: about the episode, how the visuals are made, a scene-by-scene B-roll brief, the full timed script; uploads it as `scriptFile`, type text/plain with a UTF-8 BOM, because text/markdown and a charset are refused and storage serves it without a charset; without the BOM the Hindi shows as gibberish). Show id: `s179316354460510fa` ("Science: Biology"). `CMS_KEY` lives in `.env`; never print it.

## Gotchas

- `T()` matches substrings: "Bio" also hits "Biology", "एक" hits twice. Use `nth`.
- The checklist side panel covers the right ~800 px: end centred chips before `p.at` or move them to x≈520.
- Billboard 3D signs need ≥1.9 units width at camera distance ~13 to be readable.
- Glass and very light materials under a spotlight bloom into blobs: use toon materials there.
- Speaker tags anchor to the real head (`localToWorld`), not the group origin.
