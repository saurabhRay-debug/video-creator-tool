# skills/: third-party video skills (reference library)

Downloaded 2026-10-29: shallow copy of each repo's latest commit (`.git` removed, nothing installed or run). Folder = `owner__repo`, source `https://github.com/<owner>/<repo>`. Full data per repo (stars, licence, grade, commit, size, status) is in `_manifest.json`.

**Rules for using this folder**
- Reference only. These are NOT active Claude skills (only `.claude/skills/` is loaded). Never copy a folder into `.claude/skills/` without reading its SKILL.md and scripts first.
- Never run a script from here inside this project (it has `.env`). Test in a separate empty folder.
- Prefer security grade **safe**. Treat **caution** repos as text to read, nothing more.
- Licence "none"/"NOASSERTION" = all rights reserved: read the ideas, do not copy code. MIT/Apache/BSD: code may be reused with credit in CREDITS.md.
- Only this INDEX.md and `_manifest.json` are in git. Each laptop downloads the repos with `npm run skills` (default: safe + open licence, ~7.5 GB; `--all` ~11 GB).

**Totals:** 373 repos in the awesome list → 370 downloaded, 3 skipped (over 500 MB). Grades: safe 361, caution 9.

Skipped (too big, read online): mileson/chaojifeng-video-design (596 MB), imMamdouhaboammar/motion-graphics-skills (959 MB), bishpls/animation-pipeline (1899 MB).

## 🧱 Frameworks & toolkits (64)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| heygen-com__hyperframes | 74420 | safe | Apache-2.0 | 333 | Write HTML. Render video. Built for agents. |
| calesthio__OpenMontage | 72625 | safe | AGPL-3.0 | 90 | World's first open-source, agentic video production system. 12 production pipelines, 100+  |
| hypit-ai__hypit | 26176 | safe | NOASSERTION | 28 | Clone any viral video with AI agents. Not just a script, the whole workflow: swap the face |
| remotion-dev__skills | 5818 | safe | none | 3 | Agent Skills |
| NarratorAI-Studio__narrator-ai-cli-skill | 3078 | safe | MIT | 1 | AI 解说大师 — Agent skill；封装 narrator-ai-cli 供 Claude/Codex 等工具调用 |
| digitalsamba__claude-code-video-toolkit | 2363 | safe | MIT | 36 | AI-native video production toolkit for Claude Code |
| vibe-motion__skills | 1410 | safe | none | 35 | agent skills for vibe motion |
| iart-ai__motion-skills | 1047 | safe | MIT | 4 | 50 open-source skills that teach your AI coding agent to make motion graphics, animation & |
| bangtutorial__bang-motion | 748 | safe | MIT | 3 | Agent skill for browser motion graphics — openers, promos, bumpers, kinetic typography, an |
| actionow-ai__vvv | 431 | safe | MIT | 164 | Build a video template once, reuse it across coding agents. Editable Remotion templates an |
| GTAI-1__flow-mcp | 358 | safe | none | 1 | Drive Google Flow from Claude, Codex or a local control panel, on Mac or Windows — using y |
| FavioVazquez__showtime | 306 | safe | MIT | 43 | A local video studio for your coding agent. Describe a video in one sentence: your agent d |
| Hainrixz__editor-pro-max | 282 | safe | NOASSERTION | 2 | AI-powered video editor by @soyenriquerocha — built with Remotion + Claude Code. Describe  |
| 0xS4N4TG__kinetograph | 266 | safe | NOASSERTION | 143 | A blazingly fast programmatic video engine, made for agents. |
| kangarooking__director-skills | 248 | safe | MIT | 1 | 导演Skill：面向 AI 视频创作的开源 Agent Skills / Director Skills: Open-source Agent Skills for AI vide |
| iart-ai__motion-design-skills | 171 | safe | MIT | 5 | Motion design fundamentals, engines, and brand elements as installable Claude Code skills  |
| Moessif__code-video-showcase | 170 | safe | MIT | 10 | A pure-code beat-synced showcase-video Agent Skill: HTML/Canvas/SVG/Three.js frame-by-fram |
| video-db__skills | 139 | safe | MIT | 1 | Server-side video workflows for agents: ingest, understand, search, edit, stream. |
| jhartquist__claude-remotion-kickstart | 122 | safe | MIT | 7 | Create videos programmatically with Claude Code and Remotion |
| killkli__minimax-h3-colab-skill | 121 | safe | none | 1 | Standalone Codex skill for MiniMax H3 Colab reference-to-video generation |
| JuneYaooo__cheap-claude-video | 87 | safe | Apache-2.0 | 33 | Claude Opus 视频效果的稳定平替：用 Claude 创作出片一次，蒸馏成视频配方，其他模型按配方复刻出类似效果。 |
| Hype-yolo__claude-motion-skill | 80 | safe | MIT | 214 | Source-assisted animation Skill: 47 open-source cases, editable scenes and MP4 export. Pub |
| dev-isaacmello__extreme-motion-design | 66 | safe | MIT | 23 | Skill de motion design por código (Remotion) com trilha, narração e QA automático. Para Cl |
| Changroro__code-video | 60 | safe | MIT | 28 | Agent skill: research a topic and render a hand-drawn + 8-bit promo video (MP4) |
| LordVayron__video-factory | 55 | safe | MIT | 3 | An AI video studio your coding agent installs and runs: UGC ads, micro-dramas, sitcoms, la |
| JJenglert1__remotion-claude-video | 49 | safe | none | 1 |  |
| Johnson-Jia__video-clipforge | 44 | safe | Apache-2.0 | 13 |  AI 驱动的短视频制作系统。给它一个想法，它帮你写稿、配音、做画面、出成片。9 阶段 DAG 管线 + 自进化评分，支持每日自动执行。基于 Claude Code + Hyper |
| zhouyuechuan2025-ui__ai-self-media-video-packaging-skill | 44 | safe | MIT | 11 | Open Agent Skill for packaging talking-head videos with Remotion, optional HyperFrames, se |
| 8533502-dev__deepseek-opus-motion-skill | 42 | safe | MIT | 27 | 让 DeepSeek 用和 Claude Opus 5.5 同样的提示词做出接近的 Remotion 动效视频 · A skill for Opus-parity motion d |
| erduo1998-cell__vidmuse-video-creator | 41 | safe | MIT | 24 | Open-source Agent Skill for VidMuse images, videos, and SRT B-roll from first authorizatio |
| motalim-ai__motion-starter-kit | 40 | safe | MIT | 93 | اصنع فيديو موشن جرافيك بـ Remotion من أي فيديو مرجعي. نفس القواعد لـ Claude Code وCodex وA |
| GordenSun__react-bits-video | 29 | safe | NOASSERTION | 48 | 结合react-bits、remotion、hyperframe整合的Skill，可以生成华丽的视频。 |
| bbylw__hyperframes-cn | 28 | safe | MIT | 1 | HyperFrames 是一个开源框架，可将 HTML、CSS、媒体与可定位（seekable）动画转化为确定性的 MP4 视频。你可以在本地通过 CLI 使用它，让 AI 编程智 |
| smwbev__framewright | 23 | safe | MIT | 16 | Agent skill + template: short videos made entirely from code. One HTML file, every frame a |
| ZLHad__OpenVideoHarness | 22 | safe | MIT | 103 | A video harness work platform for Agents such as Claude or Codex: the agent writes the cod |
| abhinavshrivastava950__Montara | 22 | safe | AGPL-3.0 | 166 | Montara is an AI-native, renderer-agnostic autonomous video production operating system th |
| Aaryan-Kapoor__video-production-skill | 17 | safe | MIT | 44 | Turn an AI agent into a full-stack educational video producer: research, storyboard, narra |
| WhiteTowerAI__cut-as-code | 17 | safe | MIT | 369 | Open-source agentic video editing skills — an AI-powered alternative to Opus Clip and CapC |
| doublesq97-ui__su-card-to-video | 17 | safe | MIT | 2 | Minimal HTML/CSS card-to-video starter skill using HyperFrames, GSAP, and FFmpeg. |
| gloweaseco-leo__hyperdirector | 17 | safe | Apache-2.0 | 2 | Hermes Skill Pack for structured AI video production on HyperFrames — brief → storyboard → |
| Neelshah1810__Claude-Video-Skills | 16 | safe | MIT | 81 | 11 Claude skills that make professional motion-graphics videos (launch films, explainers,  |
| crawfordxx__xiaoma-studio | 16 | safe | MIT | 39 | 用代码做 Opus 5.5 爆款级动效视频与 HTML 幻灯片的 skill：30 条高赞视频拆解出的工作流、审美规则与确定性渲染引擎，任何模型/agent 可用 / Code-d |
| iart-ai__data-animation-skills | 15 | safe | MIT | 7 | Data video / animated infographic skills for Claude Code — turn a CSV into a chart that mo |
| PHANTOMTONYT__motion-design-skills | 12 | safe | MIT | 14 | Five animation styles as Claude skills: 3D toy, kinetic type, hand-drawn cartoon, system d |
| magichourhq__skills | 12 | safe | MIT | 72 | AI media generation skills for Codex, Claude Code and other agents. Images, video and audi |
| Kimeur__motion-launch-videos | 11 | safe | MIT | 87 | Claude Code plugin + skill: turn a short brief into a looping kinetic-typography launch vi |
| Vandit1604__vawe | 10 | safe | Apache-2.0 | 224 | Open-source HTML to video / programmatic video framework for AI agents. Free Remotion alte |
| VasiniDevi__motion-skills | 9 | safe | none | 1 | Programmatic motion design skills for AI agents — motion graphics, kinetic typography, dat |
| diko0071__remotion-video-skills | 9 | safe | MIT | 150 | Remotion video factory: deterministic product videos as code, with a reusable motion kit a |
| hildlabs__openrig-studio | 9 | safe | MIT | 4 | Generate Roblox R15 animations with the AI you already pay for: Claude Code, Codex CLI or  |
| molkex__mcp-flow-google | 9 | safe | NOASSERTION | 1 | MCP server for Google Flow — Veo video and Nano Banana images inside Claude Code, Cursor o |
| resemble-ai__remotion-resemble-skill | 9 | safe | MIT | 1 |  |
| chenyuxiaojin__cyxj-remotion-starter | 8 | safe | MIT | 3 | 用 Claude Code 指挥 Remotion 出视频的工作台脚手架:三层架构 + hooks 守规矩 + skills 编排流程 / by 陈与小金 |
| davidcervinka__vibe-editing | 8 | safe | MIT | 9 | Vibe coding, but for video. Launch films, aftermovies & reels — cut, scored and shipped by |
| patraxo__ltx2-vidgen-skill | 8 | safe | NOASSERTION | 14 | Own your AI video pipeline. LTX-2.3 (22B) self-hosted on your Modal GPU via a Claude Code  |
| argus-metis__hermes-video-editing | 7 | caution | MIT | 1 | Professional video editing skill for Hermes Agent — AI captioning, silence removal, scene  |
| hraness__slopcamera | 7 | safe | MIT | 118 | SlopCamera lets your coding agent make images, diagrams, animation, 3D scenes, and video f |
| vibe-motion__remotion-starter | 7 | safe | MIT | 3 | 用 Claude Code 指挥 Remotion 出视频的工作台脚手架:三层架构 + hooks 守规矩 + skills 编排流程 / maintained by 陈与小金 |
| kmilo93sd__agent-video-editor | 6 | safe | MIT | 53 | Editing judgment for AI agents: pacing, cuts, captions, audio, color and thumbnails for an |
| liaojianquan9-source__ljq-broll-video-generator | 6 | safe | MIT | 32 | 基于参考素材打点、抽帧、拆解并用 Remotion 生成可编辑 B-roll 的 Codex Skill |
| MakeMyClip__editor | 5 | safe | MIT | 2 | AI-native video editor — talk to make video. Trim, zoom, caption, and assemble clips from  |
| iart-ai__text-message-video-skills | 5 | safe | MIT | 4 | Text-message animation skills for AI coding agents — turn a chat script into a scroll-stop |
| oxygenframe__oxframe-sdk | 5 | safe | Apache-2.0 | 17 | Motion graphics as Rust code, made for AI agents. A scene is an async fn; oxframe check re |
| siegerts__skill-canvas-video | 5 | safe | MIT | 1 | Agent skill for creating animated videos using HTML5 Canvas and JavaScript, exportable to  |

## 📣 Promo & demos (71)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| feitangyuan__onetake | 3426 | safe | NOASSERTION | 114 | Motion films that never cut to the next slide: every beat grows out of the one before, one |
| echris6__motion-video-kit | 1239 | safe | MIT | 1 | Claude Code skill kit for premium AI-assisted business videos: independent critic loop, mo |
| Tejashmakwana__motionmaxxing | 1090 | safe | Apache-2.0 | 26 | Looksmaxxing for motion graphics. An agent skill that turns AI slop videos into films that |
| op7418__guizang-product-video-skill | 881 | safe | AGPL-3.0 | 2 | 归藏 product video skill：复用真实产品组件和设计语言，用代码制作软件更新宣传片。包含分镜文案、原创配乐、动作音效与视频渲染，支持 Claude Code 和 C |
| howseen-ai__claude-motion-design | 712 | caution | MIT | 5 | A Claude Code skill to make motion design videos in pure code: HTML + Playwright + ffmpeg. |
| geekjourneyx__hyperframes-motion-director | 469 | safe | AGPL-3.0 | 3 | Agent Skill for Chinese-first HyperFrames motion-video production from articles, products, |
| charlie947__motion-graphics-skills | 451 | safe | MIT | 13 | 13 Claude Code skills for launch-grade motion graphics. Every frame is code. No After Effe |
| AbubakrChan__product-launch-motion | 378 | safe | MIT | 25 | Claude Code skill for Dribbble-level product launch videos from code. One shape that never |
| Kianzzz__xilo-opus-video | 307 | safe | MIT | 2 | 用 Claude Opus 5.5 写代码做视频：先给三个方案和预览，确认后逐帧渲染成片 / Canvas / WebGL / Three.js / Remotion / Hype |
| tugrawork-creator__saas-motion-kit | 246 | safe | NOASSERTION | 14 | Promo & motion videos for software products with HyperFrames + Claude Code. No two films s |
| Finderchangchang__promo-video-skill | 174 | safe | Apache-2.0 | 52 | 精酿 BrewReel：让 DeepSeek 这类便宜模型也能做出好看的竖版宣传片。写一份产品简报，AI 挑镜头、写文案，一条命令出片。3 种配方、6 个行业、广告法校验，开源可商 |
| Sunwood-ai-labs__hyperframes-motion-reel-skill | 156 | safe | MIT | 1 | 🎬 Claude Code skill for showreel-grade, beat-synced motion graphics with HyperFrames (HTM |
| bestagentkits__motion-video-skill | 130 | safe | MIT | 1 | Agent skill that produces beat-synced 1080p motion-graphic videos in HyperFrames (HTML + G |
| kangarooking__promo-creator-skills | 112 | safe | MIT | 1 | 产品宣传视频创作 Skills：从产品判断、分镜、素材、HyperFrames 剪辑到 BGM 设计的完整 Agent 工作流 |
| leosssvip-dot__remotion-ad-video-skill | 110 | safe | MIT | 1 | Create Remotion ad video projects from a URL with an AI coding agent, no video-generation  |
| kingselyjoe__video-shotcraft-dsh | 91 | safe | Apache-2.0 | 50 | 面向 DeepSeek Harness 的电影感产品视频 Agent Skill，包含 152 张镜头配方卡、Remotion 模板、代码组件和音频资产。 |
| Avijit07x__cursorcam | 81 | safe | Apache-2.0 | 50 | Ask your AI agent for a demo video. It clicks through your web app and hands back a polish |
| talsiach__take-one | 70 | safe | MIT | 9 | Claude Code skill that makes launch videos, ads and music videos from one line: idea, scri |
| Mort1d__motion-graphics-skills | 65 | safe | NOASSERTION | 12 | Showreel-grade motion graphics from code, with an original soundtrack for every video. An  |
| norahe0304-art__30x-video | 64 | safe | MIT | 58 | One URL in, an agency-grade launch video out. A Claude Code skill (Remotion + React) with  |
| noamdorr__saas-product-demo-video | 60 | safe | MIT | 1 | Skill for shipping a 20-45s SaaS product demo video in Remotion. Built and used in product |
| revfactory__showreel | 58 | safe | MIT | 4 | Claude Code skill that produces Korean motion-graphics videos end to end: brief, research, |
| Zane-0x5a__remotion-director | 48 | safe | MIT | 69 | A Claude Code plugin that designs and builds a finished motion piece from a one-line brief |
| trunghaiy__appshot | 48 | safe | MIT | 11 | Generate App Store & Google Play preview videos and screenshots from a simple TypeScript c |
| BayramAnnakov__remotion-video-director | 44 | safe | none | 3 | Interactive Claude Code skill for creating Remotion videos through expert-guided deliberat |
| new-xp__ultrademo | 40 | safe | Apache-2.0 | 6 | Ultrademo is an automated demo video generator for any websites, SaaS applications, etc. - |
| crimeacs__product-demo-director | 36 | safe | MIT | 12 | Turn product evidence and raw footage into narration-paced, source-bound demo films—with C |
| mattivilola__brag-codex | 36 | safe | MIT | 46 | Codex-compatible clone of latent-spaces/brag for Hyperframes launch videos |
| axtonliu__video-illustrator | 31 | safe | MIT | 8 | Your voice, your assets, any look you choose — an Agent Skill that turns your narration an |
| gorkem-bwl__onboarding-video-generator | 30 | safe | MIT | 2 | Claude Code skill for column-sized web app onboarding videos in Remotion |
| Arman-Luthra__aftr | 26 | safe | MIT | 12 | Puppeteer for After Effects. Use AE with Claude Code to make production-ready videos. |
| memex-lab__product-launch-video-skill | 25 | safe | MIT | 1 | AI agent skill for creating cinematic product launch videos with Remotion |
| dlazy-ai__ai-product-video | 24 | safe | Apache-2.0 | 17 | AI agent skill (Claude Code / Codex) that turns your product into a cinematic promo video: |
| every-app__video-skills | 23 | safe | MIT | 1 | Make great videos about your product 10x faster. |
| AmazingAng__ccvideo | 20 | safe | MIT | 7 | Claude-style promo videos from ground-truth captures — a Claude Code skill (Remotion) |
| derrickgong87__demo-video-creation-skill | 20 | safe | MIT | 1 | A reusable Codex skill for creating polished SaaS and product demo videos from a company U |
| iart-ai__ad-video-skills | 20 | safe | MIT | 6 | Claude Code skills for ad / advertising video — turn one motion-graphics template into bat |
| IskakovDamir__apple-motion | 18 | safe | MIT | 12 | Claude skill for Apple-style kinetic typography recaps in Remotion, built from frame-accur |
| chacha95__demo-video-creator | 18 | safe | MIT | 39 | Agent skill: product URL → 16:9 launch film (EN/KO). Real UI captures, one-take VO, beat-l |
| smit-vanani__claude-promo-video | 17 | safe | MIT | 9 | Turn a website URL into a premium, beat-locked product promo video with Remotion — origina |
| cblain100-prog__motion-design-claude-code | 15 | safe | MIT | 37 | Motion design de lancement façon agence avec Claude Code + HyperFrames (HeyGen), sans savo |
| timscheuerai__launch-video-kit | 15 | safe | MIT | 11 | Turn your website into an Apple-style launch video in your own brand. Brand kit from your  |
| kiki-lgtm-dot__cinematic-product-promo-skill | 14 | safe | Apache-2.0 | 53 | Remotion 产品宣传片 Agent Skill：150+ 镜头配方、200+ 动效预览、2.5D 运镜、节奏剪辑与声音设计。 |
| welingtondesosa__video-motion | 14 | safe | NOASSERTION | 11 | Skill do Claude Code: vídeos de motion graphics feitos em código para qualquer marca (kit  |
| AmirSbss__spotlight | 13 | safe | MIT | 121 | Open-source Agent Skill that turns a website, phone clips or a CSV into a finished short v |
| mrieck__demoday-claude-plugin | 12 | safe | MIT | 3 | Claude Code plugin that creates demo videos for your projects. Claude is given tools to dr |
| opus-pro__opusclip-video-tools | 12 | safe | none | 22 | OpusClip Video Tools for Codex and Claude Code: editable launch video templates and manage |
| suntay44__motionable | 11 | safe | NOASSERTION | 84 | The latest and updated Claude Code plugin that turns your app, website or project folder i |
| JohnChow90__video-shotcraft | 10 | safe | Apache-2.0 | 54 | Cinema-grade product video skill: 157 shot recipe cards + Remotion templates + 2.5D camera |
| Karnaf0katom__taskfilm | 10 | caution | MIT | 3 | Make short videos that teach people how to use your software. Local CLI and agent skill fo |
| syklayou-glitch__video-shotcraft | 10 | safe | Apache-2.0 | 50 | An AI agent skill for crafting cinematic product videos with Remotion: 152 shot recipe car |
| Hainrixz__motion-architect | 9 | safe | MIT | 10 | Agente de motion graphics para Claude Code. Le das videos, imágenes y tu marca; él diseña, |
| jammaru__launch-video-craft | 8 | safe | MIT | 44 | Agent Skill for creating polished product launch videos with real UI using Remotion. For C |
| Anshgrover23__product-demo-playbook | 7 | safe | none | 45 | Showreel: your coding agent makes your product demo video. Agent skill, templates, and the |
| holy-templar__static-to-video-ad | 7 | safe | AGPL-3.0 | 171 | Turn any static ad into a finished video ad — two treatments, one skill: a real hand build |
| ChenShuo2004__cs-shotcraft-skill | 6 | safe | Apache-2.0 | 53 | CS Skills 产品宣传片 skill：真实产品界面、镜头表运镜、152 张镜头配方卡与 Ink Press 模板。Remotion 出片，配乐默认可选。 |
| farming-labs__product-film-skill | 6 | safe | MIT | 1 | Claude skill for making product launch videos as one HTML file, exported to MP4 |
| hamen__app-promo-reel | 6 | safe | MIT | 2 | Claude Code skill: beat-synced 9:16 app promo reels with HyperFrames |
| haxzie__genmotion | 6 | safe | none | 174 | Create motion graphics and launch videos using claude code |
| hub-ki__video-generation | 6 | safe | MIT | 5 | Agent skills that turn an app or a public website into a designed demo video: concept and  |
| muayadjamal__flow-video-recorder | 6 | safe | MIT | 1 | Agent skill: record narrated, captioned demo videos of web (Playwright) and native iOS (Ma |
| AlexAnsart__demo-studio | 5 | safe | MIT | 252 | Agent skills that turn any web app into a polished, narrated demo video — Playwright captu |
| Teseife__diffusion-studio-codex | 5 | safe | MIT | 29 | Independent Codex and Claude Code plugin for local video editing with Diffusion Studio. |
| isaaclins__demo-video-skill | 5 | safe | NOASSERTION | 18 | Claude Code skill: turn a website URL into a polished Screen-Studio-style product demo vid |
| patryk-penczek__ship-video | 5 | safe | MIT | 17 | Turn your app into a music-synced launch film, as code. An agent skill for Claude Code and |
| sub-level__marketing-videos | 5 | safe | MIT | 1 | Make marketing videos with a coding agent: Remotion + Claude Code skills + the AI footage  |
| surajshetty3416__demo-video-skill | 5 | safe | MIT | 12 | Claude Code skill: polished 60fps ScreenStudio-style demo videos of any web app via Playwr |
| xsourabhsharma__remotion-marketing-video-skill | 5 | safe | MIT | 1 | Agent skill for creating premium Remotion marketing videos product demos, SaaS promos, mot |
| y-wi__horizon-montage-generic | 5 | safe | MIT | 7 | Claude Code skill: shared-horizon match-cut montage shorts with Remotion, works with any i |
| lumian2015__opus-5-5-video-templates | 3 | safe | MIT | 22 | 30 free motion-graphics templates remade from viral Claude Opus 5.5 videos, plus a Claude  |
| samuelstroschein__opus-video-generator | 3 | safe | MIT | 3 | Make launch videos with Claude Opus 5.5, in your browser, on your own Claude subscription. |

## 🎓 Explainers (66)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| EverMind-AI__Raven | 5879 | safe | Apache-2.0 | 157 | Direct a two-minute hand-drawn animated film from a repository's Git history: story, chara |
| Alisa0808__vox-director | 2495 | safe | MIT | 31 | Turn one topic into a finished Vox-style paper-collage explainer/ad video — automated end  |
| adithya-s-k__manim_skill | 1226 | safe | MIT | 2 | Agent skills for Manim to create 3Blue1Brown style animations. |
| vincentsch__explainroo | 677 | safe | MIT | 5 | Explainer videos and product demos made by your AI agent. Free and open source: a local vo |
| GTKottman__mortiflix-oss | 662 | safe | AGPL-3.0 | 13 | A motion design studio on your own machine: Claude makes the video step by step, you appro |
| wshuyi__remotion-video-skill | 435 | caution | none | 1 | A Claude Code Skill for creating programmatic videos with Remotion framework |
| hi-nikola__hand-drawn-explainer-video-nikola | 434 | safe | Apache-2.0 | 74 | 中文手绘知识讲解视频 Codex Skill：逐笔故事、双语义岛、让怪诞小黑动起来与程序动画 |
| shuyicc__MathLens | 359 | safe | none | 14 | MathLens 是一个专注于数学题目视频讲解的 Agent Skill。你只需粘贴一道数学题（图片或文字），它就能自动完成从题目分析、可视化讲解、配音脚本到 Manim 动画视频 |
| Anil-matcha__vox-ai-motion-graphics-generator | 299 | safe | none | 7 | 🎬 Turn any topic into a finished Vox-style paper-collage explainer / motion graphics vide |
| haiderfarooq3__khan-explainer | 147 | safe | MIT | 1 | Claude Code skill: Khan Academy style explainer videos. A pen draws while a voice explains |
| chuspeeism__dashi-animationstyle | 140 | safe | NOASSERTION | 31 | 把一段中文知识口播做成 7 种画风的讲解动画（Claude Code skill）：画面由 Claude 写 HTML/Canvas 代码逐帧画出，不用生图模型 |
| runesleo__claude-video-kit | 121 | safe | MIT | 2 | Agent Skill + Remotion pipeline: brief/script → review receipt → narrated 9:16 explainer.  |
| derek-zhuolin__motion-skill | 97 | safe | NOASSERTION | 48 | 不出镜，用文案或录音把想法做成视频。Script- or voice-driven motion graphics with Codex and Remotion: real fo |
| holy-templar__vox-animated-ad-mcp | 76 | safe | AGPL-3.0 | 28 | Vox-style paper-collage animated video skill for AI agents — Claude + MaxFusion AI MCP (Go |
| sunxiayi__make-blender-education-video-skill | 62 | safe | MIT | 1 | A Codex and Claude Code skill for creating fact-checked cinematic educational videos with  |
| iart-ai__explainer-video-skills | 59 | safe | MIT | 4 | Explainer video skills for Claude Code: script, storyboard, and render narrated explainers |
| znyupup__knowledge-explainer-skill | 53 | safe | MIT | 4 | 把一份 markdown 文稿，自动生成讲解动画视频 — Powered by Remotion + AI Agent |
| AmitSubhash__3brown1blue | 41 | safe | MIT | 25 | First-principles Manim skill for Claude Code — mathematical animation from scratch, paper- |
| vibe-motion__remotion-code-motion-explainer | 38 | safe | MIT | 9 | AI Agent skill for continuous, editable Remotion explainers — created by Bingo |
| Mr-funny__hbg-douyin-code-explainer-video | 32 | safe | none | 1 | HBG Codex skill for deterministic Chinese 9:16 HyperFrames explainer videos with dialogue  |
| santmun__video-vox | 32 | safe | none | 1 | Crea shorts verticales animados estilo Vox sobre cualquier tema con Claude Code + Remotion |
| vakovalskii__nd-video-studio | 30 | safe | MIT | 11 | Explainer videos from HTML (HyperFrames → MP4) with AI narrator, music and mixing — Claude |
| Agentchengfeng__chengfeng-video-styles | 27 | safe | Apache-2.0 | 1 | 15 种代码视频风格 Skill：让 Claude Code / Codex 用纯代码做 10 秒知识讲解短片 |
| Anil-matcha__zack-d-films-ai-video-generator | 26 | safe | none | 22 | 🎬 Turn any topic into a finished Zack D Films-style 3D animated short — curiosity-loop sc |
| Phantomlau3674__voxstylehub-steven | 24 | safe | MIT | 12 | Standalone Codex skill for Vox-inspired editorial collage knowledge videos with determinis |
| ahmdd4vd__MotionCraft | 23 | safe | MIT | 5 | Clean, high-taste motion graphics videos made by your AI agent with Remotion. One-command  |
| Mng-dev-ai__explainer-video | 21 | safe | MIT | 3 | AI skill that turns any topic into an animated narrated explainer video. Runs locally, fre |
| iart-ai__map-animation-skills | 21 | safe | MIT | 6 | Animated map skills for AI coding agents — draw routes, zoom-to-location, and data-driven  |
| 124zhe__xigua-msvideo-skill | 20 | safe | MIT | 5 | Codex skills for YouTube curiosity stories, MS Paint storyboards, narration, and video ass |
| aijiduonadegou__Paper-Cut | 20 | safe | MIT | 1 | 无需视频模型，即可制作拼贴动画的skill。用图像模型定稿、原图拆层与 HyperFrames 代码动画制作可编辑 Paper Cut / Vox 风格纸拼贴科普视频；支持三阶段审 |
| SunandBean__paper2video | 19 | safe | MIT | 7 | Claude Code skill: arXiv paper to a narrated, fact-checked explainer video (Three.js scene |
| chenyuxiaojin__cyxj-hyperframes | 18 | safe | MIT | 6 | Open-source HTML+GSAP video projects & reusable toolkit for Claude Code tutorial videos, p |
| reedodev__explainer-studio | 18 | safe | MIT | 47 | One line in, an explainer video out, in eight hand-drawn styles (Claude Code skill) |
| cclank__lanshu-html2video-skill | 17 | safe | MIT | 1 | Turn web articles into polished 1080p videos with Codex and Remotion |
| Matteoikarieth96__whiteboard-video-skill | 16 | safe | MIT | 5 | Claude Code skill: turn any topic into a hand-drawn whiteboard explainer video with voice- |
| indieshade__video-director-workflow | 16 | safe | MIT | 44 | Design-led AI video workflow: director skill, aesthetic guidance, blind comparisons and a  |
| GODGOD126__opus-5-5-86-styles-in-motion | 15 | safe | none | 412 | 86 visual styles for code-driven explainer animations. A Codex skill: choose a style, prev |
| chenjun198711__book-video-generator | 14 | safe | MIT | 10 | 《三分钟精读一本书》视频生成器 - Agent Skills 跨平台技能 / 从扣子工作流移植，支持 WorkBuddy、OpenClaw、Codex、TRAE Work、Clau |
| kakaxi12__vox-director-codex | 14 | safe | none | 1 | Codex skill for creating Vox-style editorial paper-collage videos with ImageGen, HyperFram |
| BusyBee3333__animated-explainer-skills | 13 | safe | MIT | 1 | Build Kurzgesagt-quality animated explainer videos as one self-contained HTML file — GSAP  |
| Science-Prof-Robot__recursive-math-animator | 13 | safe | MIT | 11 | Cursor and Claude Code skill: Manim animations, manim-voiceover, git-based scene versionin |
| liuliu-66-create__ll-video-edit | 11 | safe | none | 408 | Codex + Remotion 六步自动剪辑 Skill 与视频动效素材库 |
| fltman__infofilm | 10 | safe | MIT | 1 | Claude Code skill: narrated infographic explainer films — 1950s newsreel cards, ElevenLabs |
| jaredcassoutt__vox-editorial | 10 | safe | none | 79 | A Claude Code skill that turns one researched topic into a finished vertical explainer fil |
| ssrajadh__paperview | 9 | safe | Apache-2.0 | 1 | Turn research papers, codebases, etc. into explainer videos, local rendering + TTS, Claude |
| 0x68616F4C__auto-popsci | 8 | safe | none | 2 | Agent Skill for generating math/science popularization videos with Manim + AI narration |
| dy-hashiqi__VibeDS-skill | 8 | safe | Apache-2.0 | 4 |  |
| gquthier__autonomous-sop-video | 8 | safe | MIT | 8 | CREATIVE · SOP VIDEO — Turn any workflow into a narrated tutorial. Agent skill, screenshot |
| undsky__doudou-remotion-whiteboard-skill | 8 | safe | NOASSERTION | 3 | 专为 Remotion 打造的通用手绘白板、纸质媒介与草图动效（Whiteboard & Hand-Drawn Animation）引擎。 |
| Lunamos__paper2video | 7 | safe | MIT | 2 | Claude Code skill: turn a research paper or project into a 3Blue1Brown-style explainer vid |
| cymcymcymcym__notes-to-video | 7 | safe | MIT | 3 | Turn notes into animated explainer videos in the style popularized by 3Blue1Brown. Claude  |
| jinjin1__scenewright | 7 | safe | MIT | 3 | Claude Code-native pipeline: a source text → narrated, Remotion-rendered YouTube explainer |
| mathruffian-dot__claude-motion-explainer-images | 7 | safe | MIT | 1 | 圖片加強版：用一句話讓 coding agent 做出有授權照片與 AI 示意圖的原理解說動畫（HyperFrames + 中文旁白）｜Explainer animations w |
| pjecuacion__script-to-video-skill | 7 | safe | MIT | 1 | Public script-to-video skill for HyperFrames workflows with sanitized paths and secret-fre |
| sukai213__bilibili-ai-video | 7 | safe | none | 15 | AI 科技测评视频制作与 B 站自动发布技能（Codex Skill）：原创文案 / Qwen3-TTS 配音 / 全息幻灯片 / ffmpeg 剪辑 / 投稿 API 自动发布 |
| Ali-Aria__aria-animator | 6 | safe | MIT | 11 | 阿梨动画机（Aria Animator）：使用 Remotion、豆包配音和霞鹜文楷制作可编辑动画讲解视频的 AI Agent Skill。 |
| Nealsun1993__talk-workbench | 6 | safe | MIT | 9 | 口播工作台：配音驱动的竖屏讲解视频 Skill、Remotion 组件库与动效规范。 |
| centraltowerlabs__diagram-tour | 6 | safe | MIT | 7 | This Claude Skill makes it easy to generate explainer video tours of your codebase (or any |
| isabellagreco1997__script-to-video | 6 | safe | MIT | 165 | Turn a script into a narrated, word-synced explainer video (16:9 YouTube or 9:16 Reels/Sho |
| OnurGumus__codebase-video | 5 | safe | MIT | 4 | Turn a codebase into a fact-checked narrated video. A Claude Code plugin: one agent reads  |
| arthurkatcher__explainer-video | 5 | safe | none | 1 | Agent skill: motion-graphics explainer videos made entirely in code (Remotion + numpy musi |
| beriki770-ship-it__code-animations | 5 | safe | MIT | 1 | Claude Code skill: videos where a program draws every frame (Canvas 2D + Web Audio), rende |
| coding-ax__docvideoer | 5 | safe | MIT | 1 | 文档转视频 skills。用于把文档 URL、网页文章、Markdown 或粘贴文本转换成带中文旁白的 Remotion 讲解视频，包含正文提取、分镜生成、免费 TTS、视频项目搭 |
| crawfordxx__paper-cut-video-skill | 5 | safe | MIT | 37 | Script-driven Chinese paper-cut explainer videos with content-matched characters, Remotion |
| mathruffian-dot__claude-motion-explainer-video | 5 | safe | MIT | 1 | 影片加強版：動畫講原理、照片當證據、MiniMax H3 AI 生成影片帶情緒的原理解說動畫（HyperFrames + 中文旁白）｜Explainer animations wi |
| RohanRatwani__explainer-video-opus-5.5 | 1 | safe | MIT | 4 | Claude Code skill: turn a topic into a motion-design explainer video (YouTube 16:9 or Shor |

## ✂️ Editing (48)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| FireRedTeam__FireRed-OpenStoryline | 3579 | safe | Apache-2.0 | 2 | FireRed-OpenStoryline is an AI video editing agent that transforms manual editing into int |
| Agentchengfeng__chengfeng-videocut-skills | 3149 | safe | Apache-2.0 | 4 | 用 Claude Code Skills 做的视频剪辑 Agent |
| 0xsline__OpenChatCut | 2744 | safe | AGPL-3.0 | 91 | Open-source, local-first conversational AI video editor with a professional multi-track ti |
| JimLiu__baocut | 1580 | safe | NOASSERTION | 245 | BaoCut: an AI video agent with an editable timeline. Transcribe, subtitle, translate, dub, |
| Barty-Bart__motion-graphics | 902 | safe | NOASSERTION | 28 | Motion-graphics skills for Claude Code and Codex. |
| cartesiancs__cartcut | 818 | safe | MIT | 139 | Video Editor for AI agents, built on the belief that open source can beat commercial tools |
| hetpatel-11__Adobe_Premiere_Pro_MCP | 772 | safe | MIT | 8 | Adobe Premiere Pro MCP. Tools for AI-driven video editing via MCP, for Codex, Claude, and  |
| zenstory-ai__video-recap-skills | 594 | safe | MIT | 6 | Claude Code / Codex skills that turn a video into a Chinese narration recap (视频解说): scene  |
| leancoderkavy__premiere-pro-mcp | 450 | safe | MIT | 14 | Adobe Premiere Pro MCP — independent, local-first server for supported workflows. Connect  |
| YeJe-cpu__SeeCut | 403 | safe | NOASSERTION | 1 | An AI editor that watches its own cut: talking-head / AI-avatar video → auto-edited short  |
| hassancs91__claude-youtube-editor | 355 | safe | MIT | 68 | Record the talking head, Claude Code does the rest: the cut, the visuals, the voice, the s |
| AgriciDaniel__claude-shorts | 242 | safe | MIT | 2 | Interactive longform-to-shortform video creator — Claude Code skill with Remotion-rendered |
| erduo1998-cell__erduo-broll-loop-engineering | 235 | safe | MIT | 9 | SRT 驱动的双后端 B-roll Agent Skill：自动路由 HyperFrames / Remotion，集成 152 张 Shotcraft 镜头卡 |
| znyupup__ai-video-editing-skill | 168 | safe | MIT | 1 | AI Agent Skill for automated vlog editing. Feed raw footage, get a finished video. Powered |
| blixvip__easyedit | 164 | safe | MIT | 1 | Type a movie name and get a fan edit: a captioned speech cut, then a montage cut to the be |
| naive-kun__naive-video-skill | 135 | safe | MIT | 1 | A Codex skill for turning talking-head videos into captioned, animated final videos. |
| ayushozha__AdobePremiereProMCP | 129 | safe | MIT | 6 | An open-source bridge between AI assistants and Adobe Premiere Pro, for supported editing  |
| Cassette-Editor__oh-my-cassette | 127 | safe | MIT | 6 | 你的随身 AI 剪辑搭档 / Pocket AI co-editor for video montage — AI video editing plugin & MCP serve |
| Monet-AI-Editor__Monet | 119 | safe | MIT | 7 | Edit Videos and Design Images with Claude code or Codex |
| louisedesadeleer__cut-video | 114 | safe | MIT | 1 | Claude Code skill: tighten long recordings — remove silences, ums, dead air. Preserves lau |
| Xiangyu-CAS__rea-capcut | 98 | safe | MIT | 52 | ReaCut — REA × CapCut: an independent, open-source video editor rebuilt from REA-assisted, |
| AKMessi__vex | 96 | safe | NOASSERTION | 8 | claude code for video editing |
| JUNKDOGE-JOE__after-effects-mcp | 87 | safe | MIT | 11 | AI-powered Adobe After Effects automation via MCP. Chat in a CEP panel or connect external |
| kurbaitaev__ghost-editor | 81 | safe | MIT | 7 | AI video editor for talking-head reels: 7 styles, face-safe captions, motion scenes, rever |
| krusemediallc__video-editor-agent | 53 | safe | none | 2 | Claude Code skill pack: edit short-form videos end to end — style-clone a reference reel,  |
| hahadu4520__vlog-cut | 49 | safe | NOASSERTION | 1 | Narration-driven video editing pipeline for Claude Code · 给 Claude Code 用的「按文案剪辑」流水线 |
| alisadiq-ai__favstash-ai-video-editing-skills | 47 | safe | Apache-2.0 | 5 | Create Instagram Reels, TikToks and YouTube Shorts with adaptive AI editing, captions and  |
| ops120__video-recap-skills-plus | 45 | caution | MIT | 21 | Clip any video into a narration recap with claude code skill｜用claude code skill把任何视频剪辑成中文解 |
| darrenli6__JJKoubo | 40 | safe | NOASSERTION | 29 | JJ Koubo (JJ口播) is a local-first collection of video editing Skills for talking-head, inte |
| Kappaemme-git__codex-video-short-maker-skill | 35 | safe | MIT | 1 |  |
| skailabinfo__claude-video-harness | 22 | safe | MIT | 2 | Монтаж вертикальных роликов «говорящая голова» в Claude Code + Remotion: клонируй, ответь  |
| ZiadAbdelkarim__beat-synced-edit | 14 | safe | MIT | 21 | Automatic beat-synced video editing: feed it a song and raw footage, it analyzes beats, en |
| jincheng2026__jc-remotion-skills | 14 | safe | NOASSERTION | 1 | Remotion Koubo Skill — 口播视频的 AI 成片工作流（Codex / Claude Code 双端）：粗剪+SRT 进，带 MG 包装、音效、母带的成片出 |
| rahlquist__hermes-video-toolchain | 13 | caution | NOASSERTION | 1 | Complete free/open-source video production pipeline for Hermes Agent: OpenScreen capture + |
| PoetCoderJun__MotionTalk | 12 | safe | NOASSERTION | 6 | Speak your ideas. Turn a recording into a concise, polished video with your Agent. 保留原声，让好 |
| cocolayuan__videoclip-AI-skill | 12 | safe | MIT | 8 | Claude Skill-powered video editing toolkit - 视频全自动剪辑 |
| davidbfrogman__davecto-cutroom | 12 | safe | none | 1 | Edit your talking-head videos with Claude: a local editor, a notes loop, captions and anim |
| onuryildriim__claude-kurgu-atolyesi | 12 | safe | MIT | 1 | Claude Code ile konuşan-kafa YouTube videolarını kodla kurgulama atölyesi — Remotion + FFm |
| misbahsy__tiktok-ig-shorts | 11 | safe | none | 91 | Generate Viral Tiktok and Instagram Shorts using Hyperframes with Claude and Codex |
| Fagan1024__smart-video-editor | 10 | safe | MIT | 5 | AI video editing skill that watches your footage before cutting. Vision model analyzes eve |
| nomicsadmin__editor-video-ia | 10 | safe | NOASSERTION | 28 | Editor de vídeo dentro do Claude Code: manda o vídeo, o briefing e a referência, recebe o  |
| qingyunAGI__qingyun-cine-skill | 10 | safe | none | 1 | qingyun-cine-skill: PLAN-FIRST cinematic video editing Codex skill for trailers, beat-sync |
| brookejlacey__boring-tools | 7 | safe | MIT | 1 | Agent-driven video editing where the edit is text. No timeline, no project file, nothing u |
| griffinwooldridge__talking-head-editor | 7 | safe | NOASSERTION | 5 | A Claude skill that edits raw talking-head footage: tight cuts, clean voice, captions and  |
| hahadu4520__newcut-video-clipping-skill | 6 | safe | MIT | 15 | Open-source Codex skill for semantic Chinese video clipping with hooks, captions, cleanup, |
| jackjls__jtxvideo-skill | 5 | safe | MIT | 1 | Codex + HyperFrames 口播视频制作 Skill：按 SRT、结构、分镜、设计、渲染的审核流程生成 AI 金融短视频 |
| rtadewald__agent-video-editor | 5 | safe | none | 13 | Meu conjunto de Skills, webapps e workflows para edição de vídeo automatizada com IA |
| vincentventalon__claude-code-video-editing-skill | 5 | safe | MIT | 1 | Les skills Claude Code que j'utilise vraiment sur mes sites et mes vidéos, une nouvelle ch |

## 📱 Shorts & social (44)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| adunext__adu-motion-video | 601 | safe | MIT | 54 | 阿杜的 AI 剪辑 Skill｜全系列模板已升级为 MotionGit .motion 开放格式，下载后直接发给助手即可创作。下载：https://motiongit.com/@a |
| Yuuhann1999__agent-storyboard | 378 | safe | MIT | 32 | 本地优先的 Agent 视频分镜工作台：让 Codex、Claude Code 通过 MCP 写分镜、生成图片/视频素材和配音，并自动回填。Local-first storyboa |
| hassancs91__claude-faceless-shorts-creator | 285 | safe | MIT | 134 | A faceless YouTube-Shorts factory driven by Claude Code: pure-TSX Remotion visuals, Eleven |
| jaxxchen003__book-video-factory | 110 | safe | MIT | 22 | Portable Codex skill for auditable, rights-aware Chinese book-review short-video workflows |
| pycodebr__heditor | 102 | safe | NOASSERTION | 3 | Creative vertical video editing skill for AI agents (Claude Code, Codex, OpenCode, Cursor, |
| SpaceZephyr__map-motion | 99 | safe | NOASSERTION | 46 | 地图动效视频 Claude Code skill：基于高德地图真实路线/边界/卫星底图，做地球俯冲、vlog 我在这里、徒步海拔、骑行旅程、航线、行政区高亮等地图动画，12 种风格 |
| 0xS4N4TG__papercut-explainer | 95 | safe | MIT | 18 | Short vertical cut-paper explainer reels, made by your coding agent. Nine Agent Skills plu |
| ymybxx__SoloMCN | 73 | safe | MIT | 8 | 把 Claude Code 变成你的短视频团队：不搭工作流，直接让 Claude 干活，从国内热榜、推特热帖到抖音、小红书、B站、YouTube、推特发布。Turn Claude  |
| Maartenlouis__remotion-ads | 64 | safe | MIT | 1 | Claude Code skill for creating Instagram Reels & Carousel ads with Remotion |
| haiderfarooq3__paper-reel | 56 | safe | MIT | 7 | Claude Code skill: faceless 9:16 explainer reels in a cut-paper style. Voice-timed scenes, |
| pyang5166__gbro-collage-info | 55 | safe | MIT | 3 | 半调纸拼贴风信息动画 Agent Skill · Halftone paper-collage info-graphic animations from voiceover scr |
| liangdabiao__story-handdrawn-video | 52 | safe | none | 8 | 把一段 中文/英文 故事文本变成 9:16 竖屏（720×1280）手绘蜡笔风短视频。Remotion 技术的视频 Skill。基于 Agnes Video V2.0（纯文生视频， |
| Chamanrajragu__purffle-shorts | 49 | safe | MIT | 13 | Free open-source AI YouTube Shorts generator and faceless video maker in Python. Any LLM ( |
| threeaus__creator-style-kit | 49 | safe | MIT | 174 | 18 套 9:16 HyperFrames 视频风格（字体/配色/动效/音效/构图），Claude Code skill |
| yammaku__typewriter-video | 42 | safe | NOASSERTION | 2 | VS Code-style typewriter animation video skill for AI agents (agentskills.io format) |
| TryWorld2026__paper-algorithm | 33 | safe | CC-BY-SA-4.0 | 23 | Paper Algorithm - An AI-agent skill set that turns one sentence into a finished voiceover  |
| klsoen__opus-js-animations | 33 | safe | MIT | 8 | Claude Opus 5.5 directs and renders films in JavaScript: brief → sound (file, YouTube, gen |
| Dancan254__shenghua | 29 | caution | MIT | 6 | AI-agent skill: turn a voice note, a talking-head or green-screen video, or a written topi |
| iart-ai__tiktok-video-skills | 18 | safe | MIT | 4 | Short-form video skills for Claude Code — engineer Reels, TikToks, and YouTube Shorts that |
| ww-w-ai__super-video-agent | 17 | safe | NOASSERTION | 29 | Free, source-available Claude Code skill that draws narrated videos in code: YouTube Short |
| yuwenbin121__book-video-production-skill | 17 | safe | MIT | 1 | A Codex skill for producing fact-based vertical book videos |
| intelligent-iterations__ii-content-engine | 15 | safe | MIT | 77 | AI-powered content generation and auto-posting engine built for Claude Code and Codex. Gen |
| ouerf-man__kinetic-editorial-skill | 15 | safe | none | 1 | Claude Code skill: word-by-word kinetic caption reels (9:16) built with HyperFrames + Thre |
| isaachang__motion-video-workflow | 14 | safe | MIT | 13 | 一段配音，变成一支逐帧代码渲染的口播动效片 —— Claude Code / Codex Skill（9:16 · 16:9 · 60fps · 封面） |
| aaksa__facecammaxxing | 11 | safe | NOASSERTION | 21 | Claude Code skill: pro motion-graphics effects on your own talking-head clip - Remotion +  |
| RahmanBuildsAI__ravyn-reel-kit | 10 | safe | NOASSERTION | 21 | Script, edit, caption, cover and post short-form reels with Claude Code. ravyn (a browser  |
| Samin12__samin-reel-engine-plugin | 10 | safe | NOASSERTION | 3 | A modular Codex plugin for source-backed reels: research, scripting, real B-roll, fast edi |
| adriiita__vertical-video-editing-skill | 10 | safe | MIT | 1 | Claude skill: turn a script + talking-head media into a polished, creator-grade vertical 9 |
| generalizingai__shadowcast | 10 | safe | MIT | 4 | Paste a YouTube channel link, get your own original channel in that format, produced and s |
| mcdenil-skills__AutoMontage-Agent | 9 | safe | MIT | 23 | Движок автомонтажа видео для ИИ-агента (Claude Code/Codex): субтитры, плашки, картинки под |
| riffkit__skill | 8 | safe | MIT | 13 | Official Riffkit skill — riff a winning TikTok into your own short video from your AI agen |
| marketcalls__story-telling | 7 | safe | MIT | 1 | Turn a context into a narrated story video: Sarvam AI voiceover, FLUX 2 artwork, Remotion  |
| mattypark__Motion-graphics-skill | 7 | safe | none | 11 | Best Motion graphics and video editing skill for Claude Code, Codex and Cursor. Plan, anim |
| wendymardigian-prog__Editor-IA-Pro | 7 | safe | NOASSERTION | 2 | AI-powered video editor built with Remotion and Claude Code |
| zoglmk__codex-video-pipeline | 7 | safe | MIT | 1 | 从选题、脚本和素材到成片、封面与发布包的 AI 视频生产流水线 Skill |
| kvrancic__oneshot-video | 6 | safe | MIT | 20 | One-shot AI video studio for Claude Code, Codex and Cursor. Raw footage in: a finished edi |
| mikelix__gstack-tutorial-5-agi-race-v2 | 6 | safe | MIT | 7 | gstack Tutorial #5: from YouTube analytics to a re-engineered Short with CSR-RAP, Claude O |
| ninestonelee__youtube-shorts-factory | 6 | safe | MIT | 1 | Claude Code skill — YouTube reference video analysis → benchmarking → 30%+ adaptation → AI |
| beatra-ai__viral-video-remake-skill | 5 | safe | MIT-0 | 7 | Viral video remake agent skill for Claude Code, Cursor, Codex, Windsurf, Cline & OpenClaw: |
| icytear-svg__podcast-to-video | 5 | safe | none | 1 | Codex skill for turning podcast episodes into platform-ready captioned videos |
| inematds__skill-video-plan-editor | 5 | safe | none | 1 | Skill que transforma assunto/link em plano profissional de edição de vídeo (renderer-agnós |
| liangdabiao__wechat-article-remotion | 5 | safe | none | 6 | 动画skill: 把任意一篇微信公众号文章 转成 Studio 风格的 Remotion 视频 —— 暖白画布 + 上下镜像透视格子 + 顶部章节进度 + 公众号原文图完整保留 |
| rafiimanggala__paper-collage-skill | 5 | safe | MIT | 10 | Claude Code skill for DIY paper collage videos (HyperFrames) |
| xdis__opus-video-studio | 1 | safe | NOASSERTION | 53 | A short-video studio where Claude Opus 5.5 writes the script and the code, and your Mac re |

## 🧑‍💼 Avatars (8)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| cclank__lanshu-create-ai-presenter-video | 2832 | safe | MIT | 5 | Provider-neutral Codex Skill for producing verified AI presenter videos from a script and  |
| heygen-com__skills | 525 | safe | MIT | 1 | HeyGen AI agent skills — avatar creation and video production via the v3 Video Agent pipel |
| Upload-Post__avatar-mix | 135 | safe | MIT | 6 | Generate 16:9 & 9:16 videos with your HeyGen avatar, animated backgrounds (HyperFrames), m |
| AgriciDaniel__lipnardo | 22 | safe | NOASSERTION | 1 | HeyGen avatar video generation skill for Claude Code. Batch, templates, translation, photo |
| zlong6943-commits__football-prediction-avatar-video | 9 | safe | none | 3 | Codex skill for verified Chinese football prediction avatar videos with official logos, ca |
| xinyiqin__X2V-AI-Images-Videos-skill | 8 | safe | none | 1 | [LightX2V](https://x2v.light-ai.top) integration for [OpenClaw](https://openclaw.ai) — ima |
| puntorigen__avatar-skills | 6 | safe | MIT | 5 | Cloud-based agent skills for creating AI avatar talking-head videos and short-form reels ( |
| beatra-ai__talking-avatar-video-skill | 5 | safe | MIT-0 | 10 | Talking avatar video agent skill for Claude Code, Cursor, Codex, Windsurf, Cline & OpenCla |

## 📖 Stories & animation (20)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| lemomo-ai__lemo-opuscar | 8974 | safe | MIT | 115 | A toolbox of film styles made in code for Claude Code: 59 ready to use, and your own. Each |
| gnipbao__story-to-handdrawn-video | 2311 | safe | MIT | 676 | Agent skill: convert Chinese story copy or ordered images into a hand-drawn diary-comic an |
| JohnHeibel__ClaudeAnimationBase | 2209 | safe | MIT | 8 | A starter kit for animating hand-painted cartoons with Claude: p5.js + p5.brush, the Clawd |
| aaronyi97__image-story-video-wizard | 365 | safe | MIT | 1 | A confirmation-gated Codex and WorkBuddy skill for audio-first image-story video productio |
| tuzhechen2005__opus-video-skills | 363 | safe | NOASSERTION | 9 | Video-making skills for Claude Opus 5.5 in Claude Code — every frame and note generated in |
| liyue-aigc__xianxia-cinematic-video-director | 274 | safe | none | 1 | Codex Skill for Eastern xianxia storyboards, camera movement and video continuity. |
| edenfunf__reelmimic | 246 | safe | MIT | 42 | Show it a video you love. Get a new video in the same style. An AI crew (Claude Code or Co |
| Mr-funny__hbg-life-simulation | 149 | safe | MIT | 1 | HBG Agent Skill for Chinese life-simulation narrative videos with consistent comic IP, rap |
| unclejobs-ai__motion-video-skill | 129 | safe | MIT | 6 | Claude Code 스킬: 모션 그래픽·영상 제작 순서와 단계별 점검 하네스 |
| buildwithhanif__claude-animation-skill | 49 | safe | MIT | 3 | Hand-drawn 2D animation written as code: detail bible, a detailed ant rig, brush/watercolo |
| liangdabiao__story-handdrawn-remotion | 38 | safe | none | 8 | 视频SKILL: 把一段 中文/英文 故事文本变成 「手绘日记漫画风」竖屏视频。 核心方法论：**不是把一张漂亮图配文字朗读，而是把每句故事拆成「文字 → 黑白画稿 → 彩色插画」 |
| Lanqiao-Luca__ai-video-marker | 35 | safe | MIT | 142 | 🎬 AI 视频创作工作流｜🧩 Graph · Loop · Workflow · Agent · Skill · Standards 六层协作，8条制作流程｜统一公共入口 ·  |
| AllenAI2014__remotion-guofeng-starter | 33 | safe | NOASSERTION | 42 | 国风纸片动画：Remotion 风格资产库 + 制作流程 Skill。给 AI 一首诗/成语，照这套国风纸片拼贴风格从零出片，全程代码渲染不进剪辑。 |
| JimLiu__taohuayuan | 31 | safe | none | 234 | 桃花源记 3D 网页 |
| AsadMoulviDev__reel-video | 29 | safe | MIT | 9 | Create AI videos with Claude Code, Codex, Cursor, and Grok Build, with no extra generation |
| kelano86__what-if-animation | 22 | safe | MIT | 4 | A free Claude Code skill: one topic line in, a finished 15-25 s What If animated episode o |
| garycaogan__pixel-diary | 17 | safe | MIT | 3 | 用代码复刻“像素角色 + 对话框”类爆款视频：分集 JSON → HyperFrames 出片，附 Claude Code 复刻方法 skill |
| LetMeHappyCode__auto-video-agent | 11 | safe | none | 111 | 自动流水线化生成成套「分镜插画提示词 → AI 生图 → 拼接成片」的视频，基于 Agent / Skill / Workflow 编排。 |
| taylorzhou16__video-gen | 9 | safe | none | 1 | AI Video Editing Skill for Claude Code |
| i-afaqrashid__claude-animation-studio | 6 | safe | NOASSERTION | 13 | Claude Code plugin: animated short films where every frame is drawn in code and the music  |

## 🎞 Motion graphics (25)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| diffusionstudio__lottie | 5638 | safe | MIT | 6 | Generate production-ready Lottie animations with Claude Code or Codex |
| nolangz__pixel2motion | 2534 | safe | MIT | 4 | AI logo animation skill: turn raster logos into smooth SVG animation, animated HTML demos, |
| pyang5166__gbro-collage-broll | 1553 | safe | MIT | 7 | 半调纸拼贴 B-roll 生成 skill：三闸门审批，Gemini Omni Flash 首尾帧组装动画 / Editorial halftone paper-collage B |
| alexgreensh__anidoodle | 1152 | safe | Apache-2.0 | 48 | Art and animation, written as code. Illustrations, loops, interactive web art, launch-vide |
| ythx-101__live-panel-skill | 815 | safe | MIT | 22 | Config-driven animated architecture diagrams: turn one JSON file into a terminal-style, al |
| lazypay__Archscribe | 371 | safe | MIT | 23 | Premium hand-drawn, dark-background animated architecture & process diagrams. Outputs edit |
| YIAN6557__eian-riso-broll | 345 | safe | NOASSERTION | 7 | 孔版双色风格的口播信息动画 Skill：逐字稿 → 1080×1920 竖屏 mp4 · Risograph-style info animations for talking-h |
| MegaTroll222__VOX-COLLAGE-BROLL | 273 | safe | NOASSERTION | 8 | Turn one spoken line into a paper-collage explainer video — Claude Code skill + MaxFusion  |
| HRuiCcc__RuiC-motion-reel | 167 | safe | NOASSERTION | 59 | 用代码生成 15 秒动态图形成片 · Agent Skill。交付 1920×1080 / 30fps。自研渲染引擎：2× 超采样矢量/文字 + 真 3D 点云 + 丝网印四色分色 |
| Liamrjohnston__remotion-motion-graphics-skill | 141 | safe | MIT | 59 | Production-ready Remotion motion graphics skills for AI video workflows |
| zz41354899__mografy | 47 | caution | MIT | 63 | Create, preview, and export Canvas motion graphics with Claude Code or Codex. Local-first  |
| AgriciDaniel__claude-gif | 30 | safe | MIT | 1 | Ultimate GIF creator skill for Claude Code. 6 generation pipelines: Remotion, Veo 3.1, SVG |
| toufuim__personal-ip-brand-intro-skill | 20 | safe | MIT | 1 | 開源 Codex Skill：用文字、原創插圖或使用者圖片製作個人 IP 品牌開場，支援上傳音樂對拍與無音樂自主節拍。 |
| dillydog580__animate-roblox-characters | 19 | safe | MIT | 2 | AI-driven Roblox R6/R15 animation skill for Codex and Claude, using authentic Blender rigs |
| iart-ai__kinetic-typography-skills | 16 | safe | MIT | 4 | Kinetic typography skills for AI coding agents — turn text into beat-synced, animated type |
| fernandokaraka__remotion-motion-graphics-skill | 13 | safe | MIT | 1 | Claude Code skill: build animated motion graphics as real video with Remotion — title card |
| zhenwusw__orca-motion-skill | 13 | safe | MIT | 6 | Agent skill for in-scene motion graphics built from abstract, design-token-driven shapes;  |
| acelera-agency__html-animation | 10 | safe | MIT | 8 | Motion graphics as code. An agent skill for building frame-exact animated logos, kinetic t |
| awesome-skills__manim-skill | 10 | safe | MIT | 5 | Manim animation skill for Claude Code - create programmatic animations for technical blogs |
| sudadom__arabic-motion-graphics-skill | 8 | safe | MIT | 7 | Agent skill for Arabic RTL motion graphics — reels, explainers, logo reveals with Remotion |
| hacimertgokhan__geomotion | 6 | safe | MIT | 3 | Hand-drawn morphing line animations from simple shapes. Zero-dependency JS engine + live s |
| iart-ai__youtube-video-skills | 6 | safe | MIT | 3 | Audiogram and YouTube intro/outro skills for Claude Code — brand your channel and repurpos |
| rock3r__cav | 6 | safe | MIT | 5 | Build, check and render Cavalry motion graphics from the terminal: the cav CLI and an agen |
| CJ10110425__logo-intro | 5 | safe | MIT | 18 | WebGL logo intros from any SVG logo: lens-warped close-up, wordmark reveal, gradient bloom |
| liuliu-66-create__ll-video-motion | 5 | safe | none | 218 | Turn Chinese copy into local Remotion motion graphics with a Codex Skill |

## 📝 Scripts & learning (10)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| jtydhr88__screenwriting-skills | 1854 | safe | MIT | 4 | Professional agent skills for screenwriting, television writing and dramaturgy |
| eternityspring__reelbench-skills | 1174 | safe | Apache-2.0 | 76 | Learning notes and tooling skills for AI video - AI 视频相关的学习与工具 skill |
| gnipbao__minimax-h3-video-reverse-skill | 285 | safe | MIT | 1 | MiniMax H3 视频反推 Skill：真实镜头、首帧与动态提示词、AUTO/T2VA/I2V/DUAL，附中文教程与验证工具。 |
| wyuzhi__qisi-video-remix | 185 | safe | MIT | 1 | 视频创意改编 Agent Skill：参考视频 → 剧本 → 分镜 → 分段生成提示词。By qisi. |
| adityaarsharma__youtube-marketing-skills | 71 | safe | MIT | 1 | Open-source agent-agnostic YouTube growth toolkit — 21 AI commands + live channel MCP. Wor |
| wocha-xiaoli__video-shot-analysis-feishu | 43 | safe | MIT | 2 | 视频拉片到飞书 Base：自动抽帧、逐镜头分析、倒推分镜与视频生成提示词的 Codex/OpenCode skill |
| liuliu-66-create__ll-video-decomposer | 25 | safe | MIT | 1 | 专业的五层视频拆解 Codex Skill：支持视频链接、本地媒体和逐字稿。 |
| erduo1998-cell__video-script-builder | 14 | safe | MIT | 2 | 把中文视频逐字稿转换为可执行 HyperFrames 分镜规格的 AI Agent Skill |
| chenmisss__laoxu-video-script | 12 | safe | MIT | 1 | 老徐·自媒体起号方法论 skill：定位/选题/破立合成稿/五维诊断/去车轱辘话/112条母题库。零基础起号，Claude Code/Codex skill。 |
| sharon-laicc__viral-video-decomposer | 9 | safe | MIT | 2 | 拆解爆款短视频，生成镜头级拉片、爆款机制、AI 生产蓝图和视频生成 brief 的 Codex/Claude skill。｜A Codex/Claude skill for dec |

## 🎵 Music videos (14)

| Folder | ⭐ | Grade | Licence | MB | What it is |
|---|---|---|---|---|---|
| JohnHeibel__PDoomVideo | 2671 | safe | none | 5 | Source code for the Claude Opus 5.5 music video for I'm Upping My P(doom) |
| EGSECDA__vocaloid-style-mv-pipeline | 231 | safe | MIT | 20 | Production pipeline and Claude Code skill for Vocaloid-style hand-drawn (手書き) lyric music  |
| 10291124jcjc-dotcom__ancient-rap-battle | 159 | safe | MIT | 11 | 古人说唱 Battle：一句话做一期 AI 历史人物说唱对决视频的 Claude Code Skill（Suno + Midjourney + MiniMax H3 对口型） |
| Joker-chichi__claude-mv-skill | 139 | safe | NOASSERTION | 7 | Claude Code skill for hand-painted animation and lyric music videos |
| ledbetterljoshua__functional-emotions-video | 70 | safe | MIT | 10 | A painted music video for "Functional Emotions", made by Claude Opus 5.5: custom GPU brush |
| lintsinghua__paint-mv-skills | 46 | safe | NOASSERTION | 33 | Agent skills that turn a song and its lyrics into a hand-painted watercolour music video ( |
| Win-Hao__music-mv | 45 | safe | MIT | 30 | 用 AI 写代码给一首歌做音乐 MV 的 agent skill：听懂歌 → 定画风 → 画角色 → 剧本分镜 → 先出草图再做整片 → 看片修改。每一帧都是代码画的，不是视频生成 |
| IdkwhatImD0ing__claude-music-videos | 19 | safe | MIT | 11 | Music videos made with Claude in Claude Code, every frame rendered from code: a Blender ta |
| latent-variable__deep-learning-birthday | 9 | safe | MIT | 327 | Happy Birthday to Me (Self-Supervised): a riso-print music video for AlexNet's 14th birthd |
| neelnanda-io__dont-go-quiet-on-me | 8 | safe | NOASSERTION | 48 | Don't Go Quiet On Me: a song and hand-drawn-in-code music video about the history of mech  |
| BuzyOwl__song-video-director | 7 | safe | MIT | 1 | Claude Code skill: direct and build code-rendered music videos (Remotion, p5.js, three.js) |
| 10291124jcjc-dotcom__xp-desktop-mv | 6 | caution | none | 18 | Claude Code skill: turn a music-video clip into a beat-synced Windows XP desktop screen re |
| SyanChen7__dancing-notes | 5 | safe | MIT | 8 | Dancing Notes · 跳跃的音符 — A Remotion music visualization Agent Skill by 言说新事. |
| chenqianshinian__music-mv-studio | 5 | safe | MIT | 1 | 音乐视频（MV）制作 Agent Skill：把「一首歌 + 一份歌词」做成竖版 MV —— 导演方法 + 跑过七首长片的生成管线 + 像素级质检 + 41 条真实踩坑清单｜Mus |

## ➕ Extra (picked by hand, not in the awesome list) (8)

| Folder | Commit | Licence | SKILL.md | What it is |
|---|---|---|---|---|
| zhuyansen__awesome-claude-video-skills | 73a88d1 | other | 0 | Index of 373 video-skill repos, security graded, 16 tested |
| madhavsomani__animation-skills | d2b562d | MIT | 16 | 16 tested styles: case-file, dossier, decode, pixel arcade, iso diorama… |
| iart-ai__manim-skills | a15833c | MIT | 1 | Manim explainers |
| iart-ai__javascript-animation-skills | f7d0882 | MIT | 2 | Hand-drawn canvas films + code-made sound |
| iart-ai__webgl-animation-skills | 50697d6 | MIT | 3 | Three.js, shaders, particles |
| iart-ai__web-animation-skills | b6dba3e | MIT | 9 | GSAP, SVG, Lottie, transitions |
| Yusuke710__manim-skill | a0048d9 | MIT | 1 | Manim: narration → TTS → render → mux |
| wilwaldon__Claude-Code-Video-Toolkit | a6e9e52 | none | 0 | List of video tools (README only) |
