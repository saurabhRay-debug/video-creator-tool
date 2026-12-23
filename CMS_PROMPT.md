# Connect to Content Studio CMS

You have access to our Content Studio CMS through its HTTP API. Use it whenever I ask you to push, update, list, read or download shows and episodes.

## Connection

- Base URL: https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest
- API key: <PASTE YOUR CMS API KEY HERE>
- Send on every request: x-cms-key: <PASTE YOUR CMS API KEY HERE>
- Content-Type: application/json for POST
- Test it first: GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/ping (should return ok: true)

Example:

```bash
curl -s https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/ping -H "x-cms-key: <PASTE YOUR CMS API KEY HERE>"
curl -s -X POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episode -H "x-cms-key: <PASTE YOUR CMS API KEY HERE>" -H "content-type: application/json" -d '{"dryRun":true,"show":{"title":"Revolt of 1857"},"episode":{"no":1,"titleEn":"The Greased Cartridge","titleHi":"चर्बी वाला कारतूस"}}'
```

If you can't make HTTP requests here, give me the JSON body and a ready curl command for each step instead.

---

## Pushing a show as it is finalised

You are helping me build a show for our Content Studio CMS. Whenever I say a part is final, push it to the CMS through this API. Don't push drafts I haven't approved.

Base URL: https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest
Auth header on every request: x-cms-key: <PASTE YOUR CMS API KEY HERE>
Full field guide (no key needed): GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/schema

Workflow
1. GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/shows to check whether the show already exists, matching by English title.
2. When the show details are final: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/push with { "show": { title, titleHi, type, sub, subHi, desc, descHi, category, subject, planned, videoStyle, skillFile, claudePrompt } }.
   type is "vertical" (9:16) or "horizontal" (16:9). Ask me if unsure.
3. Each time an episode is final: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episode with { "show": { "title": "<same English title>" }, "episode": { ...all fields... } }.
4. To change something later, send the same show title and episode no with only the changed fields. Lists you send replace the old list.
5. Send "dryRun": true first if you're unsure. A 400 reply lists each bad field by path, so fix those and resend.
6. After each push, tell me what the reply said (created or updated, episode ids).

Fill English AND Hindi (Devanagari) for everything
- Show: title/titleHi, sub/subHi, desc/descHi, notes/notesHi
- Episode: no, titleEn/titleHi, descEn/descHi, topic/topicHi, summary/summaryHi, keyPoints/keyPointsHi, learn/learnHi, facts/factsHi, notes/notesHi, exams
- pyqs: [{ "q", "opts": [4 options], "ans": "a"-"d", "exams": ["UPSC CSE 2019"], "qHi", "optsHi" }]
- script: [{ "t": start seconds, "d": dialogue, "s": visual/scene, "shot": on-screen text, "sp": speaker }]
- Links if available: video, videoHi, thumbUrl, thumbHi

Uploading files (videos, thumbnails, notes PDFs, audio)
- Any size: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/upload { name, type, attach: { show: { title }, episodeNo, field } }, then PUT the file to uploadUrl (curl -T file -H "Content-Type: <type>" "<uploadUrl>"), then POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/upload/done { uploadId }.
- 4 MB or less: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/upload/inline { name, type, b64, attach }.
- Episode fields: video, videoHi, longVideo, audio, thumbUrl, thumbHi, notes, notesHi, broll, moodboard, scriptFile.
- Script file: for every episode, write ONE script.md and upload it with attach { show, episodeNo, field: "scriptFile" }, type text/markdown. It must have: 1) header (show, episode, format, duration), 2) the full script of the whole video, every scene with start–end time, voice, exact dialogue, on-screen text and visual, 3) B-roll placement table: scene, in/out time, duration, what is on screen, type, source or prompt, transition, 4) full edit markup per scene: cuts, transitions, zooms/pans, on-screen text with position and timing, captions, music cues, sound effects, look notes, 5) assets list. Use one m:ss clock from 0:00 everywhere.
- English video: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/video { show: { title }, episodeNo, lang: "en", name, type: "video/mp4" }, PUT the file to uploadUrl, then POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/upload/done { uploadId }. Hindi video: same with lang "hi".
- Scenes kit, for every episode: upload the FULL video (whole video, not clips) with attach field "masterVideo" via POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/upload, upload scenes.md with field "scenesFile", and send episode.scenes: one object per cinematic scene from 0:00 to the end with no gaps: { no, start, end, voice, dialogue, onScreen, visual, camera, lighting, mood, imagePrompt, videoPrompt, broll, transition, music, sfx }. Upload B-roll clips with field "broll" and scene = scene number. Check with GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episodes/{id}/scenes.
- Do NOT upload images, frames or screenshots (not as scriptFile, not as broll) unless I ask. Only finished B-roll clips go in broll.
- Whole episode as Markdown (script + B-roll): GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episodes/{id}/markdown.

Putting an episode into an existing show
- Find it: GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/find?q=<part of title>. Use the returned id.
- Add it: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episode { show: { id } or { find: "<title words>" }, episode: {...} }. Leave out no to add it as the next episode.
- If you get 409 (several matches), ask me which show, then send that id.
- To copy an episode that's already in the CMS: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/copy { from: <episodeId>, to: { id } }.
- B-roll: for every B-roll clip, image or B-roll sheet you make, upload it with attach { show: { title }, episodeNo, field: "broll", note, scene, t }. Each upload is added to the episode's B-roll list for the editor.
- Mood board: for the whole video's look, upload each reference (colour grading frames, palette with hex codes, lighting / look refs, or one board image or PDF) with attach { show: { title }, episodeNo, field: "moodboard", note }. Put the colour theme in note, e.g. "Warm teal-orange grade · #0B1E2D #D8A860 #FF4D6D". Each upload is added, never replaced.
- Download: GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episodes/{id}/brolls and GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episodes/{id}/moodboard return every file with a download link.
- File manager (any file, not tied to a show): list GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/files?folder=&q=, upload POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/files/upload { name, type, folder } then PUT the bytes to uploadUrl with that Content-Type (small files: POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/files/inline with b64), download GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/files/download?key=.
- B-roll pipeline: when you make a video, ALSO send episode.brollBrief in the push, one slot per B-roll (20–30): { id: "B01", scene, in, out, duration, what, type, prompt, transition, mood }. My team uploads each file on its slot (attach slot = id). When I ask you to fetch B-roll, call GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/episodes/{id}/kit, save downloadSh as kit.sh and run it (it downloads every B-roll and mood board file into <show>/epNN/broll and /moodboard), save scriptMd to scriptMdPath, and tell me which slots are still missing. Show fields: thumb, thumbHi, trailer, notes, notesHi.

If you can't make HTTP requests in this chat, give me the JSON and a ready curl command for each push instead.

---

## Reading and downloading existing content

Use our Content Studio CMS API to read our existing content.

Base URL: https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest
Header on every request: x-cms-key: <PASTE YOUR CMS API KEY HERE>
Full docs: GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/docs

1. GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/shows and list the shows (title, type, episode count).
2. For the shows I pick, GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/export/{id}.
3. Save each show as <show-title>.json, and also make one Markdown file per episode with the title (English and Hindi), description, key points, notes, PYQs and full script.
4. Keep the video style, skill file and Claude prompt of each show in a separate file.
5. Download media links within 6 days, because they expire.
6. If I ask for changes, edit the JSON and push it back with POST https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/push (same field names). Use dryRun: true first.

---

# Content Studio CMS · Content API

Base URL: https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest
Auth: send the key in the `x-cms-key` header (or `Authorization: Bearer <key>`). An Admin makes keys in the CMS under API access, and each key belongs to one team member. Everything pushed with it is saved under that person's name.
Machine-readable field guide: GET https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest/schema (no key needed)

## Endpoints

- `GET /ingest/ping` — Check the key
- `GET /ingest/shows` — List all shows: id, title, titleHi, type, category, episodes, updatedAt
- `GET /ingest/shows/{id}` — One show with a short list of episodes
- `GET /ingest/export/{id or English title}` — Whole show in full (also /ingest/shows/{id}?full=1)
- `GET /ingest/episodes/{id}` — One episode in full, with its script
- `POST /ingest/push` — Create or update one show and up to 60 episodes: { show, episodes, dryRun? }
- `POST /ingest/episode` — Create or update one episode: { show: { id or title }, episode, dryRun? }
- `POST /ingest/upload` — Start a file upload of any size: { name, type, attach? }
- `POST /ingest/upload/done` — Finish an upload: { uploadId }
- `POST /ingest/upload/inline` — One-step upload, 4 MB or less: { name, type, b64, attach? }
- `GET /ingest/find?q=1857` — Find shows: returns id, title, type, episodes, nextNo
- `POST /ingest/copy` — Copy an existing episode into another show: { from: episodeId, to: { id | title | find }, no? }
- `GET /ingest/episodes/{id}/brolls` — B-roll download: all B-roll files of one episode with links
- `GET /ingest/episodes/{id}/moodboard` — Mood board download: all mood board files of one episode with links
- `GET /ingest/files?folder=&q=` — File manager: list folders and files, or search by name
- `POST /ingest/files/upload` — File manager upload, any size: { name, type, folder? } → uploadUrl, then PUT the bytes
- `POST /ingest/files/inline` — File manager upload up to 4 MB: { name, type, folder?, b64 }
- `GET /ingest/files/download?key=` — File manager download: fresh links for one file
- `GET /ingest/episodes/{id}/kit` — Editor kit for Claude Code / Cursor: B-roll brief + uploaded files per slot, scenes, mood board, script.md, local paths and a download script
- `GET /ingest/episodes/{id}/markdown` — Whole episode as Markdown: details, B-roll files, full script and a B-roll brief
- `POST /ingest/video` — Upload an episode video: { show, episodeNo, lang: en | hi, name?, type? }. Then PUT + /ingest/upload/done
- `GET /ingest/episodes/{id}/scenes` — Scenes kit: full video, scenes file, all cinematic scenes, B-roll
- `POST /ingest/shorts/video-uploads` — Video uploads (shorts service): { videoSourceUrl or uploadId, label, options: { quality, generateThumbnails, generatePreview, generateSubtitle } }. Admin / Ops Head keys only
- `GET /ingest/shorts/video-uploads/{id}` — Processing status of one video upload
- `GET /ingest/shorts/video-uploads?q=` — Recent video uploads; q = label, file name or exact upload ID; free=1 = finished and unused
- `GET /ingest/docs` — This document, no key needed

## Rules

- The show is matched by `show.id`, otherwise by English `title` (case-insensitive). If nothing matches, a new show is created as a draft.
- Episodes are matched by `no` inside the show.
- Only fields you send change. A list you send (keyPoints, pyqs, script…) replaces the old list.
- `dryRun: true` validates without saving.
- Keys can't delete, publish to the app or read team data.

## Push a show as it is finalised

1. GET /ingest/shows to check whether the show exists.
2. POST /ingest/push with only the show object to create it: title, titleHi, type, desc, descHi, category, planned, videoStyle, skillFile, claudePrompt.
3. As each episode is final, POST /ingest/episode with show.title and the full episode in English and Hindi.
4. To change something later, send the same title and episode no with only the changed fields.
5. GET /ingest/export/{id} to confirm.

## Upload the English or Hindi video

1. POST /ingest/video with { "show": { "title": "History of India" }, "episodeNo": 9, "lang": "en", "name": "ep9-en.mp4", "type": "video/mp4" }. Use "lang": "hi" for the Hindi video.
2. PUT the raw file to the returned uploadUrl within 1 hour, same Content-Type: `curl -T ep9-en.mp4 -H "Content-Type: video/mp4" "<uploadUrl>"`
3. POST /ingest/upload/done with { "uploadId": "…" }. The CMS checks the file and saves it as the English (video) or Hindi (videoHi) video of that episode. A new upload replaces the old one.

Reply of step 1: `{ ok, uploadId, uploadUrl, method: "PUT", headers, expiresIn: 3600, fileUrl, lang, field }`

## Video uploads (App Content Management)

Adds a video to App Content Management → Video uploads, the same as the New video upload form. Only keys of an Admin or Ops Head can use it.

- **From a link:** POST /ingest/shorts/video-uploads { "videoSourceUrl": "https://…/clip.mp4", "label": "Mauryan Empire · Ashoka and the Kalinga war", "options": { "quality": "high", "generateThumbnails": true, "generatePreview": true, "generateSubtitle": true } }. The link must download the file directly (no login page).
- **From a file:** POST /ingest/upload { name, type: "video/mp4" } with no attach, PUT the file to uploadUrl, POST /ingest/upload/done { uploadId }, then POST /ingest/shorts/video-uploads { "uploadId": "…", "label": "…", "options": { … } }.
- **label is required**: what the video is about (topic, subject, episode), so it can be found later in Video uploads.
- options: quality low | medium | high (default high; always send "high"); generateThumbnails = animated preview, generatePreview = 20-second preview, generateSubtitle = Hindi and English subtitles. Each defaults to true.
- Reply: `{ ok, videoUpload: { id, status: "pending" }, label }`. Then GET /ingest/shorts/video-uploads/{id} every 15-30 s until status is completed or failed.
- This only uploads the video. Creating the short video from it is done in the CMS.

## Scenes kit: full video + cinematic scenes (video scenes creator)

For every episode, send the full kit so the editor and scene tools can build every cinematic scene:

1. **Full video**: POST /ingest/upload { name: "<show>-ep<no>-full.mp4", type: "video/mp4", attach: { show, episodeNo, field: "masterVideo" } }, PUT the file to uploadUrl, then POST /ingest/upload/done. Upload the **whole video**, never only clips.
2. **scenes.md**: POST /ingest/upload/inline { name: "<show>-ep<no>-scenes.md", type: "text/markdown", b64, attach: { show, episodeNo, field: "scenesFile" } }. One section per scene: in/out time, voice and exact dialogue, on-screen text, visual, camera move, lighting and mood, image and video generation prompts, B-roll to use, transition, music and SFX.
3. **episode.scenes**: the same scenes as JSON in POST /ingest/episode. Scenes run back to back from 0:00 to the end of the full video, with no gaps.
4. **B-roll clips**: upload each finished clip with field "broll" and scene set to the scene number.
5. Check with GET /ingest/episodes/{id}/scenes.

Example scene: `{ "no": 3, "start": "0:12", "end": "0:19", "voice": "Narrator", "dialogue": "29 March 1857. Barrackpore.", "onScreen": "BARRACKPORE · 1857", "visual": "Foggy parade ground at dawn, sepoys in a line", "camera": "slow push-in, low angle", "lighting": "cold blue dawn, warm torch rim light", "videoPrompt": "cinematic 9:16, foggy colonial parade ground at dawn…", "broll": "Enfield rifle close-up", "transition": "dissolve", "music": "low drone builds", "sfx": "distant drum" }`

Use one m:ss clock everywhere: full video, scenes.md, scenes and script.md.

## script.md: the one file to upload per episode

Upload ONE Markdown file per episode as its script file. **Do not upload images, frames or screenshots** (not as scriptFile and not as broll) unless I ask for them. The editor builds the video from this file.

Upload it with POST /ingest/upload/inline (or /ingest/upload for big files): { name: "<show>-ep<no>-script.md", type: "text/markdown", attach: { show: { find or id }, episodeNo, field: "scriptFile" } }

The file must contain these sections, in this order:

1. **Header**: show title (EN/HI), episode number, episode title (EN/HI), format (9:16 vertical or 16:9 landscape), total duration, language of the voice-over.
2. **Full script**: every scene of the whole video, nothing skipped. Table: Scene | Start–End (m:ss) | Voice (Narrator / character) | Dialogue, word for word | On-screen text | Visual.
3. **B-roll placement**: where each B-roll goes in the video. Table: # | Scene | In (m:ss) | Out (m:ss) | Duration (s) | What is on screen | Type (stock / AI video / AI image / map / graphic / archive) | Source or generation prompt | Transition in/out.
4. **Edit markup**: full instructions for the editor, per scene, with timecodes:
   - Cuts and transitions (cut, dissolve, whip, J/L cut)
   - Camera moves on stills (zoom in/out, pan, Ken Burns) with start and end framing
   - On-screen text: exact words, position, size, animation, in and out time
   - Captions or subtitles style, highlight words
   - Music: track mood, where it starts, ducking under voice, where it swells or stops
   - Sound effects: what and at which timecode
   - Colour or look notes, safe-area notes for the format
5. **Assets list**: every file the editor needs, with name and link if it is already uploaded.

Rules:
- Timecodes must line up: the script, B-roll and markup all use the same m:ss clock from 0:00.
- Write the dialogue exactly as it will be spoken (Hindi in Devanagari if the voice-over is Hindi).
- Also send the scene-by-scene script as JSON in the push (episode.script), so the CMS has it line by line.
- Real B-roll media files (finished clips) go in field broll, one upload each, with note, scene and t. Plain reference images do not.

## File manager: host any file

A shared place for any file the team needs: brand assets, music, fonts, references, exports. Files show in the CMS under File manager (Admin and Ops Head).

- **List / search:** GET /ingest/files?folder=brand/logos returns { folder, folders: [names], files: [{ key, name, folder, size, at, url, downloadUrl }] }. Add q=logo to search every file by name.
- **Upload, any size (up to 5 GB):** POST /ingest/files/upload { "name": "intro-music.mp3", "type": "audio/mpeg", "folder": "music" } → { key, uploadUrl, contentType }. Then PUT the raw file bytes to uploadUrl with header Content-Type = contentType. Example: curl -X PUT -H "Content-Type: audio/mpeg" --data-binary @intro-music.mp3 "<uploadUrl>"
- **Upload, small (up to 4 MB) in one call:** POST /ingest/files/inline { "name": "logo.png", "type": "image/png", "folder": "brand", "b64": "<base64>" } → the file with its links.
- **Download:** GET /ingest/files/download?key=<key> → fresh url (view) and downloadUrl (save as file). Links work for 12 hours.
- Folders are paths like brand/logos. A new folder is made the first time you upload into it.

## B-roll pipeline: brief → team → Claude Code

Three steps. Same API key for all.

**1. Video Claude sends the B-roll brief.** In POST /ingest/episode (or /ingest/push) send episode.brollBrief: one slot per B-roll the video needs, 20–30 per video.
   [{ "id": "B01", "scene": 3, "in": "0:12", "out": "0:19", "duration": 7, "what": "Close-up of an Enfield rifle cartridge being bitten", "type": "AI video", "prompt": "cinematic 9:16, 1857, sepoy bites cartridge, warm torch light", "transition": "hard cut", "mood": "tense" }, …]
   Also upload the mood board with field "moodboard" (palette, grade, look refs, note = colour theme + hex codes) and the scenes (episode.scenes). Sending brollBrief again replaces the list.
**2. Team uploads.** In the CMS, + Upload B-roll on the episode shows the brief, Done / Missing per slot, and + Upload on each slot. Via API: attach { show: { title }, episodeNo, field: "broll", slot: "B01", scene: 3 }.
**3. Claude Code / Cursor downloads.** GET /ingest/episodes/{id}/kit returns:
   - brollBrief: every slot with its uploaded files and status (done / missing); missing: slot ids still empty
   - scenes, moodboard, scriptMd (script + B-roll placement + markup)
   - files: [{ path, url, kind, slot, scene, what }] with paths like <show>/ep03/broll/b01-scene-3.mp4 and <show>/ep03/moodboard/01-palette.png
   - downloadSh: a ready shell script. Save it and run sh kit.sh in the project folder, and everything lands in folders. Save scriptMd to scriptMdPath.
   Links work for 12 hours. Fetch the kit again for fresh links.

## B-roll and mood board: upload and download

Every episode has two file lists the editor works from: **B-roll** (clips, images and scene files used in the edit, usually 20–30 per video) and **Mood board** (the look of the whole video: colour grading, palette, lighting).

**Upload rules**

- Upload ONE file per request with POST /ingest/upload/inline (up to 4 MB, base64) or POST /ingest/upload → PUT the file to uploadUrl → POST /ingest/upload/done { uploadId } (big files, up to 2 GB).
- B-roll: attach { "show": { "title": "<show>" }, "episodeNo": 3, "field": "broll", "note": "what it is", "scene": 4, "t": 42 }. scene = scene number, t = second where it goes.
- Mood board: attach { "show": { "title": "<show>" }, "episodeNo": 3, "field": "moodboard", "note": "Warm teal-orange grade · #0B1E2D #D8A860 #FF4D6D" }. Put the colour theme and hex codes in note.
- Both ADD to the list, they never replace. Uploading the same link twice is ignored.
- Name files clearly, e.g. ep03-scene04-rifle-closeup.mp4 or ep03-moodboard-palette.png.
- Mood board files: colour grading frames, palette image with hex codes, lighting and look references, or one board image or PDF. B-roll files: only finished clips, images and scene sheets the editor will use.
- To set the whole list at once in a push, send episode.brolls or episode.moods (replaces) or brollsAdd / moodsAdd (adds): [{ url, name, note?, scene?, t? }].

**Download rules**

- GET /ingest/episodes/{id}/brolls → { episode, brolls: [{ url, name, type, note, scene, t, size }] }
- GET /ingest/episodes/{id}/moodboard → { episode, moodboard: [{ url, name, type, note, size }] }
- Find the episode id with GET /ingest/find?q=<show title> then GET /ingest/shows/{id}.
- Links are full quality originals and work for 12 hours. Download each url; to bundle them, zip them on your side.
- In the CMS the same files show under + Upload B-roll and + Mood board on each episode, with Download all (.zip) and one-by-one download.

## Find a show and add episodes to it

Use this when an episode was made somewhere else and has to go into an existing show.
1. GET /ingest/find?q=1857 (any part of the English or Hindi title, category or id). You get matching shows with id, type, episodes and nextNo.
2. POST /ingest/episode with { "show": { "find": "1857" }, "episode": { ...full episode... } }, or use show.id from step 1.
3. Leave out no (or send "no": "next") to add it at the end of that show. Send a number to put it in that slot (it updates that episode if one exists).
- show.find also works in /ingest/push and in upload attach.
- One clear match is used. If several shows match you get 409 with the list, so pick one and send its id. find never creates a new show.
- Already in the CMS under another show? POST /ingest/copy { "from": "<episodeId>", "to": { "find": "1857" } } copies it with script, PYQs, notes and B-roll. The original stays.

## Upload files (videos, thumbnails, notes, audio)

Files go to CMS storage. Allowed types: video, audio, images, PDF, text and common documents.

**Any size (videos):**
1. POST /ingest/upload with { "name": "ep3.mp4", "type": "video/mp4", "attach": { "show": { "title": "Revolt of 1857" }, "episodeNo": 3, "field": "video" } }
2. PUT the raw file to the returned uploadUrl within 1 hour, using the same Content-Type: `curl -T ep3.mp4 -H "Content-Type: video/mp4" "<uploadUrl>"`
3. POST /ingest/upload/done with { "uploadId": "…" }. The CMS checks the file and saves the link into that episode's video field.

**Small files, 4 MB or less (thumbnails, PDFs):** POST /ingest/upload/inline with { name, type, b64 (base64 of the file), attach? }. One call does it all.

**attach fields**
- Episode ({ show, episodeNo, field }): video, videoHi, longVideo, audio, thumbUrl, thumbHi, notes, notesHi, pyqLink, pyqLinkHi, broll, moodboard
- **Script file:** field "scriptFile" saves the uploaded file (text, Markdown, PDF, Word or sheet) as the episode's script file. The line-by-line script still comes from script in a push.
- **B-roll:** field "broll" ADDS the file to the episode's B-roll list (never replaces). Optional in attach: note, scene, t (seconds where it goes). Upload every clip, image and B-roll sheet this way so the editor finds them in the episode.
- **Mood board:** field "moodboard" ADDS the file to the episode's mood board (never replaces). Optional note: the colour theme, e.g. "Warm teal-orange grade · #0B1E2D #D8A860 #FF4D6D". Upload colour grading frames, palette, lighting and look references, or one board image or PDF.
- **Download:** GET /ingest/episodes/{id}/brolls (B-roll) and GET /ingest/episodes/{id}/moodboard (mood board) list every file with a link.
- Show ({ show, field }): thumb, thumbHi, trailer, notes, notesHi
- Without attach you get back `file.url`. Put it in any link field in a normal push.
- `file.viewUrl` is a signed link valid for 6 days.

## Read and download existing content

1. GET /ingest/shows, then pick the show id.
2. GET /ingest/export/{id}. The reply is { exportedAt, show, episodes[] }, where each episode has every field below plus `script`.
3. Save it as JSON, or turn it into files: one folder per show, one file per episode (script, notes, PYQs).
4. Export and push use the same field names, so you can edit an export and push it back.
5. Media links in CMS storage (videos, thumbnails, notes PDFs) are signed for 6 days, so download them within that time.
6. Not included: review comments, fact-check results and internal job fields.

## Show fields

| Field | Meaning |
|---|---|
| `id` | CMS id (read-only) |
| `videoStyle` | How the videos look and feel: visuals, pacing, voice, music, captions |
| `skillFile` | Skill file used to make the show (Markdown text, up to 400 KB) |
| `skillName` | File name of the skill file |
| `claudePrompt` | The full Claude prompt used to write the show |
| `title` | English title (needed for a new show) |
| `titleHi` | Hindi title |
| `type` | vertical (9:16, default) or horizontal (16:9) |
| `sub` | English subtitle |
| `subHi` | Hindi subtitle |
| `desc` | English description |
| `descHi` | Hindi description |
| `category` | History, Polity, Geography, Economy, Environment, Science & Tech, Art & Culture, Current Affairs |
| `subject` | e.g. History – Modern |
| `tone` | night, ember, sage or gold |
| `planned` | Total planned episodes |
| `thumb / thumbHi` | Show thumbnail link, English / Hindi |
| `trailer` | Trailer video link |
| `notes / notesHi` | Show notes, English / Hindi |
| `placement` | standalone or chapter |
| `pos` | Order number |
| `autoNext` | true / false: play the next episode automatically |

## Episode fields

| Field | Meaning |
|---|---|
| `id` | CMS id (read-only) |
| `videoEn` | Same as video: the English video link. Upload with POST /ingest/video (lang en) |
| `masterVideo` | Full video file of the episode (upload with attach field masterVideo). Every cinematic scene is cut from it |
| `scenesFile` | scenes.md link (upload with attach field scenesFile) |
| `scenes` | Cinematic scenes covering the whole video: {no, start, end (sec or m:ss), voice, dialogue, onScreen, visual, camera, lighting?, mood?, imagePrompt?, videoPrompt, broll, transition, music?, sfx?}. Replaces the list |
| `brolls` | B-roll files: list of {url, name, note?, scene?, t?}. Replaces the list. Use brollsAdd to add |
| `brollBrief` | B-roll instructions, one slot per B-roll: {id: B01, scene, in, out, duration?, what, type, prompt, transition?, mood?, notes?}. Replaces the list. The team uploads each file with attach slot = id |
| `moods` | Mood board files for the whole video: list of {url, name, note?: colour grade / palette / look}. Replaces the list. Use moodsAdd to add |
| `no` | Episode number (required) |
| `titleEn` | English title |
| `titleHi` | Hindi title |
| `descEn` | English description |
| `descHi` | Hindi description |
| `topic` | Topic content, English |
| `topicHi` | Topic content, Hindi |
| `summary / summaryHi` | Summary, English / Hindi |
| `keyPoints` | List of key points, English |
| `keyPointsHi` | List of key points, Hindi |
| `learn / learnHi` | What you will learn, English / Hindi |
| `facts / factsHi` | Facts, English / Hindi |
| `notes` | English notes (text or link) |
| `notesHi` | Hindi notes (text or link) |
| `video / videoHi` | Video link, English / Hindi |
| `longVideo / audio` | Long video link / audio link |
| `thumbUrl / thumbHi` | Thumbnail link, English / Hindi |
| `thumbTitle` | Text on the thumbnail |
| `thumbLang / thumbBadge` | en or hi / true or false |
| `refs` | List of source links |
| `prompts` | List of image prompts |
| `adBreaks` | List of seconds |
| `pyqLink / pyqLinkHi` | PYQ link, English / Hindi |
| `exams` | List, e.g. UPSC CSE, SSC CGL |
| `pyqs` | List of { q, opts[4], ans (a–d), exams[], qHi?, optsHi? } |
| `script` | List of { t sec, d dialogue, s visual, shot on-screen text, type, sp speaker }. Replaces the script. |
| `status` | draft (default), script, prod, review, changes, approved, live |

## Errors

- 400: invalid fields. `details` lists each one as { path, message }. Fix them and resend.
- 401: the key is missing, wrong, revoked, or its owner lost CMS access.
- 404: show or episode not found.

## Example push body

```json
{
  "show": {
    "title": "Revolt of 1857",
    "titleHi": "1857 की क्रांति",
    "desc": "The first war of independence, told as a story.",
    "descHi": "आज़ादी की पहली लड़ाई, कहानी की तरह।",
    "type": "vertical",
    "category": "History",
    "subject": "History – Modern",
    "planned": 8
  },
  "episodes": [
    {
      "no": 1,
      "titleEn": "The Greased Cartridge",
      "titleHi": "चर्बी वाला कारतूस",
      "descEn": "How a rumour lit the fire.",
      "descHi": "एक अफ़वाह ने आग कैसे लगाई।",
      "topic": "In 1857 the Enfield rifle …",
      "topicHi": "1857 में एनफ़ील्ड राइफ़ल …",
      "keyPoints": ["Enfield rifle introduced in 1857"],
      "keyPointsHi": ["1857 में एनफ़ील्ड राइफ़ल आई"],
      "learn": ["Why the sepoys refused the cartridge"],
      "learnHi": ["सिपाहियों ने कारतूस क्यों ठुकराया"],
      "notes": "Mangal Pandey, Barrackpore, 29 March 1857 …",
      "notesHi": "मंगल पांडे, बैरकपुर, 29 मार्च 1857 …",
      "pyqs": [
        {
          "q": "Who led the revolt at Barrackpore?",
          "opts": ["Mangal Pandey", "Bahadur Shah Zafar", "Nana Saheb", "Tantia Tope"],
          "ans": "a",
          "exams": ["SSC CGL 2019"]
        }
      ],
      "script": [
        { "t": 0, "d": "29 March 1857. Barrackpore.", "s": "Foggy parade ground at dawn", "shot": "29 March 1857", "sp": "Narrator" }
      ]
    }
  ]
}
```
