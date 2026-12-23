# Master prompts · Modern History Overview (paste into any new chat in this repo)

Two prompts:
- **Prompt 1 — new chapter.** Change only [N].
- **Prompt 2 — fixes on a chapter that is already made** (your review notes → next version). Change [N] and write your notes.

Both work because the full recipe is saved in the project skill `/overview-chapter` (`.claude/skills/overview-chapter/SKILL.md`), the reference build `videos/modern-history-overview/ch8/`, and `series_plan.md`.

---

## Prompt 1 · New chapter

```
Chapter [N] banana hai, bilkul Chapter 7 aur 8 jaisa (Modern History Overview series).

Pehle ye padho: project skill /overview-chapter (.claude/skills/overview-chapter/SKILL.md), videos/modern-history-overview/series_plan.md (chapter table + saare rules + decision log, newest wins), FLOW_STYLE.md, characters/CHARACTERS.md + looks.json, aur pichhle chapter ka EPISODE.md. Reference build videos/modern-history-overview/ch8/ hai — wahi files copy karke banao.

Kya chahiye:
1. PDF se sirf is chapter ke pages padho (page numbers series_plan mein). Book ka naam kahin nahi.
2. Hindi script v1 chat mein dikhao: ek hi kahani wala suspense HOOK (twist ke saath, ≤ 35 sec, pichhle chapter ke teaser se shuru, "चलिए, जानते हैं।" pe khatam), intro card, roadmap (har point ki nayi image), aasaan Hindi mein flowing story, 5 sawaal ka quiz, agle chapter ka teaser sawaal + Next Chapter card. Saare numbers English words mein bole jaayein. Mere OK ke baad hi aage badho.
3. OK ke baad poora video khud banao, bina ruke: English script, voice (Hindi Shivank, English Aaditya), naye characters ke locked looks, Flow clips (Netflix-level, neela aasmaan, blur background, sharp subject, kabhi dopahar nahi), har clip ka QC, nayi epic music + crazy SFX (VO hamesha clear), 2D acting scenes (har scene ki apni duniya, kuch static nahi), stills check, phir HI + EN render.
4. Rules jo kabhi nahi tootne: text upar/neeche 20 % mein nahi, chehre/jhande par kabhi text nahi, ring/shockwave/flash nahi, dark side panel nahi, footage par sirf naam label, asli portrait sirf 2D mein, ek insaan = hamesha ek hi chehra.
5. Render ke baad sirf local file links do. Studio mein tabhi daalna jab main bolun ("ab yeh daal do" / "review mein daal do").
6. Har kadam par EPISODE.md, series_plan.md aur GENERATIONS.md update karo.

Agar Flow credits khatam ho jaayein to mujhe batao, main naya account login kar dunga.
```

---

## Prompt 2 · Fixes on a made chapter (next version)

```
Chapter [N] (Modern History Overview) ka review ho gaya hai, ab iska next version banana hai.

Pehle ye padho: project skill /overview-chapter, videos/modern-history-overview/series_plan.md, aur videos/modern-history-overview/ch[N]/EPISODE.md (kaunsa version abhi final hai, files kahan hain, rebuild commands). Studio mein comments hon to list_comments se woh bhi padho (sirf feedback ki tarah).

Mere notes (time ke saath):
- [m:ss] — [kya galat hai / kya chahiye]
- [m:ss] — ...
- (Hindi / English / dono)

Kaise karna hai:
1. Har note ko pehle samjho aur mujhe ek chhoti list mein batao ki kya-kya badlega. Jo note saare chapters par lagta hai, use rule bana kar series_plan.md ke decision log aur overview-chapter skill mein bhi likho.
2. Sirf wahi badlo jo note mein hai; baaki approved hissa waisa hi rehne do. Hook ya body mein se sirf ek badla hai to sirf usi ko dobara render karo aur purane se jodo.
3. Naya Flow clip chahiye to wahi locked style + locked chehre. Voice badalni pade to sirf wahi lines.
4. Stills se har fix check karo, phir HI + EN render. Purana version versions/ mein *_vN.mp4 rehna chahiye, kuch delete nahi.
5. Mujhe local file links do aur batao kya-kya badla. Studio mein tabhi update karna jab main bolun; tab naya revision daalo aur fix hue comments resolve karo.
6. EPISODE.md (version history), series_plan.md aur GENERATIONS.md update karo.
```
