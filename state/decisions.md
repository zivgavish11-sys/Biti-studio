# Decisions log (rule changes approved by Ziv)
Every change to the brain/rules (CLAUDE.md, docs/playbook.md, state/topics.md) that came out of an analytics review, with date and what changed.

- 2026-11-03: Work split into three chats — video, news carousel, analytics (every 4 days). Chats recommend to each other via state/inbox/*.md. Rule changes only after Ziv's OK.
- 2026-11-03: Three more agents: הסוכן הבוס (weekly), סוכן מקצוען המדיה (every 4 days), סוכן בקרת התפתחות (weekly). All under project 'קהילת הרובוטיקה של ישראל'.
- 2026-11-03: Added fact-checker (daily), efficiency (weekly), community (dormant until 5 comments on a post), collaborations (dormant until 200 followers IG+TikTok), milestone watcher. Every new agent interviews Ziv first. One Biti episode per day for now.
- 2026-11-03 (boss): One owner per check: the 100-followers privacy reminder is the milestone watcher's job only (removed from analytics and growth). One-off ep1/ep2 stats tasks deleted; analytics logs every episode 48 h+ old at each review.
- 2026-11-03 (boss): One open episode at a time: the video agent sends no new ideas while an episode is waiting for Ziv (CLAUDE.md §1 + video task prompt).
- 2026-11-03 (boss): Efficiency agent merged into the Boss agent (boss task prompt updated). Old disabled task 'תדריך תוכן יומי' deleted. Branch media-ep002 to be deleted (session push --delete failed).
- 2026-11-03 (boss): Control board artifact (live tree + 'waiting for Ziv' + team chat of inter-agent recommendations). Pilot with the fact-checker (prompt step 5, docs/dashboard.md); extend to all agents after Ziv's OK.
- 2026-11-03 (boss): state/goals.md filled from Ziv's interview (income long play, 5K followers by Feb 2027, ≤1 h/week, red line = factual errors). Audience chosen by boss at Ziv's request: future consumer-robot buyers. Relevant goals sent to each agent's inbox.
- 2026-11-04 (boss): 3-month target lowered by Ziv from 5,000 to 1,000 followers (Feb 2027).
- 2026-11-04 (boss): Community agent milestone raised by Ziv from 5 to 25 comments on a single post (milestone watcher prompt + milestones.md reopened).
- 2026-11-04 (media): Ziv approved all 3 visual proposals: (1) real furniture models instead of boxes in home scenes, (2) people in scenes, (3) real night sky light (HDRI) as classic default. core.js: `sky` option + `st.prop()` helper; CLAUDE.md Visual rules updated; video + news inboxes told.
- 2026-11-04 (boss): Tasks renamed by Ziv: 'Biti Studio morning ideas' → 'סוכן רילסים', 'Robotics Israel daily news carousel' → 'סוכן קרוסלות'.
- 2026-11-04 (video, Ziv): TTS text = full niqqud + punctuation; greeting 'אֲלַמֵּד' with niqqud (no more 'אלאמד'). Plan: finish 6 Biti episodes (#4 vacuum, #5 surgeon, #6 drone), then analyse all 6; next make the same Biti format but shorter, then analyse + compare to decide how to continue.
- 2026-11-04 (video, Ziv): no sound effects in episodes; only a soft, quiet, pleasant background track (build.sh + music.py changed, CLAUDE.md Visual rules).
- 2026-11-04 (media): Ziv approved proposal 'prop discs' — spinning propellers drawn as a soft see-through disc + thin cyan rim (no glow) instead of frozen blades. Built into drone/quadcopter (disc0..3 on, blades0..3 off); CLAUDE.md Visual rules; video inbox told.
- 2026-11-04 (boss): Series 'המעבדה של העוקבים' approved (docs/series/lab.md): comment 'קהילה' → named charging station; every 25 followers a new robot by poll; robots do action loops; no branded replicas. Community channel = Instagram broadcast channel. Community agent created (daily 19:37 Israel); milestone b closed.
- 2026-11-04 (community, Ziv): Instagram broadcast channel not available on our account → dropped. Next lab robot is chosen by the robot requests in the "קהילה" comments on the videos (community agent tallies). docs/series/lab.md + CLAUDE.md updated.
- 2026-11-06 (news, Ziv): daily news carousel is scheduled without his approval from now on (he gets slides + caption + planner link for info); focus on improving visuals every day. CLAUDE.md §5 step 6 + open decisions updated.
- 2026-11-06 (video, Ziv): episodes no longer open with 'אני ביטי, והיום אני אלמד אתכם'. New opening: surprising fact → curiosity question ('אז איך זה עובד?'). Also brand + 'פרק #N' badge moved below Instagram's top bar. CLAUDE.md + playbook updated; ep006 script changed.
- 2026-11-06 (video, Ziv): 'invest more in punctuation' → docs/tts-punctuation.md (measured pause per mark on our TTSMaker voice + rules + checklist), tools/punct_stats.py; CLAUDE.md §2 points to it.
- 2026-11-06 (video, Ziv): ep006 (6th = last long episode) posts Sat 2026-11-07 18:00. The shorter-format phase (2026-11-04 plan) starts with the first SHORT Biti episode on Sun 2026-11-08 18:00. One post per day, both at 18:00, so long vs short compare cleanly (Ziv picked this over a 10:00 morning post — our noon test died).
- 2026-11-07 (analytics #2, Ziv): approved (1) idea sets prefer everyday objects people own/see + broad send-group — video agent proposes ideas like that; (2) concrete number/shock fact in hook line 1 *only when the topic has one*. Rejected (3) IG Trial Reel test — not available on the account (follower threshold); (4) lighter news-carousel visuals — Ziv does nothing for carousels, the agent does it all, so keep as is. CLAUDE.md §1.3 + playbook updated; video inbox told.
- 2026-11-07 (video, Ziv): no concept-card images with the morning ideas (wastes tokens) — text only; image only after he picks. CLAUDE.md §1.
- 2026-11-07 (media, Ziv — visual workshop vs @grouper.explains): approved all 4 proposals: (1) hero stage — one hero object on a monochrome indigo stage, (2) Hebrew UI on in-scene screens (st.screen), (3) Israeli everyday prop kit (first: smartphone, router, cellTower, busStop), (4) big white caption pill with the active word in brand pink. No glow. Test plan (Ziv): don't mix with the short-vs-long test — ep007–010 = 4 shorts in classic-v1 vs the 6 longs; from ep011 (12.11) 4 episodes in hero-v2; later tests 3–4 videos vs the running average. episodes.json gets format + look tags. core.js `look:'hero'` (opt-in), CLAUDE.md Visual rules, video/analytics/news inboxes told.
- 2026-11-07 (video, Ziv): every 3rd episode = a deeper, scientific explainer (he loves deep explanations). First: ep011-touch (17,000 touch receptors in the hand). CLAUDE.md §1.
- 2026-11-07 (video, Ziv): ep011-touch uses the hero look as planned even though it is also the first deep-science episode; hero test gets one extra video and ep011 weighs less in the comparison. CLAUDE.md Visual rules.
- 2026-11-07 (boss): Community agent paused by Ziv until he asks otherwise (task disabled).
- 2026-11-07 (video, Ziv): from ep012 on, strengthen the brand colour (cyan #2ee6ff) instead of pink accents; ep008–ep011 stay as they were.
- 2026-11-07 (video, Ziv): captions get a deeper facts block (never the word 'לחנונים' — Ziv) with 3–4 verified scientific/technical facts. CLAUDE.md §3.6.
- 2026-11-07 (video, Ziv): caption deep-facts header = '😳 רגע, זה לא הכל...'.
- 2026-11-08 (boss, Ziv approved): token saving — CLAUDE.md split into a short core + docs/agents/<agent>.md (frozen full copy docs/archive/); all task prompts read only core + own doc. Fact-checker on demand only (new task trig_017YQqgPdq1RdQ6ygiCZMeSu fired by reels/carousels; old daily task deleted). Milestone watcher days 1/11/21. Growth agent paused, role merged into boss. Reels preview = 2 frames. Carousel stays daily (Ziv). Media stays every 4 days. Model changes per agent: pending Ziv's OK.
- 2026-11-08 (boss, Ziv approved): models — Opus: boss, reels, carousels, media, fact-checker; Sonnet: analytics, community, collab, growth; Haiku: milestone watcher.
- 2026-11-08 (Ziv, video chat): HERO look follows grouper.explains — captions small white box max 3 words, one key word in red #f0502a, light-blue accent #8ea6ff, one continuous world/camera (no cuts, returns to objects, zoom in/out, top-down), floating info screens + callouts, no chips. Rules in docs/agents/video.md. ep011 is the first.
- 2026-11-08 (boss weekly, Ziv approved all 3): (1) YouTube Shorts — same Biti episodes added as a 3rd provider via Metricool once Ziv opens an anonymous channel and connects it (docs/agents/video.md Publishing). (2) Efficiency task deleted (role is in boss). (3) Analytics 11.11 = log numbers only; the long-vs-short verdict is on 15.11 when ep007–010 are all 48 h+.
- 2026-11-09 (boss): YouTube channel Robotics Israel connected to Metricool by Ziv; reels agent adds YouTube from now on.
- 2026-11-10 (Ziv, news): fresh news only (event in last 24–36 h by event date; 2 stories beat an old filler); cover title = clear statement of what happened, not a vague question. → docs/agents/news.md
- 2026-11-10 (Ziv, news, update): cover title back to the fixed "מה חדש היום בעולם הרובוטים?"; rest of the fresh-news rule stays. → docs/agents/news.md
- 2026-11-10 (boss, Ziv): Facebook page Robotics Israel opened and connected to Metricool; episodes now go to IG + TikTok + YouTube Shorts + Facebook Reels (docs/agents/video.md). Boss added YouTube to ep009–011 and Facebook to ep010–011.
- 2026-11-10 (boss, Ziv): daily news carousel also posts to the Facebook page (docs/agents/news.md step 7).
- 2026-11-10 (boss, Ziv): analytics tracks YouTube + Facebook too (docs/agents/analytics.md).
- 2026-11-10 (boss, Ziv): follower goal + milestones count all four platforms (IG, TikTok, YouTube subscribers, Facebook page followers). goals.md, milestone.md, collab.md.
- 2026-11-11 (boss, Ziv): clarity rules for episodes from 5 reference reels — one object/question/mechanism, x-ray show-don't-say, one twist, 12-year-old test; extra facts only in caption (docs/agents/video.md §2).
- 2026-11-11 (boss, Ziv): the clarity-rule 'one object' must be a home/consumer robot or robotic tech — audience = future home-robot buyers.
- 2026-11-11 (boss, Ziv approved): Buffer (free) is the publisher for episodes + carousels — IG + FB + TikTok, no YouTube; question in the caption (no first comment); ≤10 scheduled per channel. Metricool free = stats only. docs/agents/video.md, news.md, analytics.md.
- 2026-11-11 (boss, Ziv approved): the 1,000 goal + milestones count IG + TikTok + Facebook (YouTube dropped). goals.md, milestone.md, collab.md, analytics.md.
- 2026-11-11 (boss, Ziv approved): if a Buffer post fails → the agent publishes it via Metricool (20/month, per network, resets on the 1st) and tells Ziv; if both fail → push Ziv at once with the file + caption. docs/agents/video.md, news.md.
- 2026-11-12 (boss, Ziv approved): ep012 hold lifted — ep012-pushback short → 13.11; ep013 new LONG episode → 14.11 (both hero look, length is the only difference). → video inbox.
- 2026-11-12 Ziv: no more niqqud in Biti scripts/TTS text; write the narration in grouper.explains style (docs/agents/video.md). Applied from ep012.
- 2026-11-12 (media, Ziv approved): carousels use one fitting set per story type (factoryHall / street facades / hero stage / farm) instead of a generic city. docs/agents/news.md → news inbox.
- 2026-11-12 Ziv: no filler boxes/background blocks — a fitting set or none; no off-style characters (people = lilac mannequins in hero); always grouper style (docs/agents/video.md Visual rules).
- 2026-11-12 Ziv: from ep013, every episode starts with 3–4 explosive hook proposals for Ziv to pick before the script (docs/agents/video.md).
- 2026-11-12 Ziv: voice speed-up 1.15× instead of 1.25× (1.25 too fast). From ep012.
- 2026-11-12 Ziv: carousel "comment the story number for the full story" — CTA line on each story slide (no emoji) + caption CTA; news agent writes dms.txt daily, Ziv sends the DMs manually. From 13.11 (docs/agents/news.md).
- 2026-11-13 Ziv: ideas come only from real questions people ask (followers' comments, surveys, Reddit/forums, viral-video comments), with emotion (fear/surprise/story); each idea shows the question, its source/how many ask, and the opening line (docs/agents/video.md).
- 2026-11-13 Ziv: episode ending ~1 s — no spoken closing line, follow card only in the last ~0.9 s (outro:'short', align --tail 0.6). From ep013 (docs/agents/video.md).
- 2026-11-13 Ziv: ending like grouper — short spoken line "עוד הסברים על רובוטים? תעקבו." + scene shrinks into a rounded card with a Follow button (outro:'card'). Replaces the no-line ~1 s ending decided earlier today.
- 2026-11-14 Ziv: video agent saves Ziv's raw recording to Biti-studio (episodes/<slug>/raw-voice.mp3, force-added) right away; if Biti-media hosting fails, mp4 goes to Ziv → boss chat hosts + schedules in Buffer (docs/agents/video.md).
- 2026-11-15 Ziv (boss chat): new series "הבית בעוד 30 שנה" replaces the lab series — a robot per 10 followers (all networks combined), names only for followers who comment "בית", vote between 2 options, Ziv collects names/votes himself. Part 1 → 19.11 (docs/series/home2056.md).
- 2026-11-15 Ziv: batch mode for reels — agree scripts one by one, Ziv sends all recordings together, then build all; ~40 s each (docs/agents/video.md). First batch: 15–18.11, 15.11 = Pokémon Go / Niantic Spatial + Coco Robotics.
- 2026-11-15 Ziv: batch order per reel = hook → script → visual script → recording, step by step; build only after Ziv says the batch is closed (docs/agents/video.md).
- 2026-11-15 Ziv (media proposal 1): the Israeli street kit (citycorner/*) is the set for every street/robotaxi/delivery story, in reels and carousels — with small changes every time (varyCity seed + layout), never the identical street (docs/agents/video.md, docs/agents/news.md).
- 2026-11-15 Ziv (media proposals 1+2): every hero episode gets one X-ray moment (object turns see-through, mechanism inside, fx-car.js xray()); two shades — light blue #8ea6ff = signal/information, deeper blue #4f6fe0 = force/movement (docs/agents/video.md).
- 2026-11-15 Ziv (revised): X-ray moment is NOT in every episode — only when Ziv asks for it per episode. Two shades rule stays (docs/agents/video.md).
- 2026-11-15 Ziv: for now reels are explainers only, no stories of things that happened (viral clips/news); emotion from the viewer's own question/fear. First: why you don't need to be afraid to bring a robot home (docs/agents/video.md).
- 2026-11-15 (boss, Ziv approved 1): all task prompts start with a safe git sync (`git fetch origin && git checkout -B main origin/main`, never plain pull); reels prompt refreshed for batch mode (no "3 morning ideas", no pinned comment).
- 2026-11-15 (boss, Ziv approved 2): scheduled/fired runs no longer write to the control board (always refused unattended); board updated only in live chats. docs/dashboard.md, docs/agents/factcheck.md.
- 2026-11-15 (boss, Ziv approved 3): exception to "explainers only" — one episode per batch may start from a question about a viral robot clip, still an explainer (docs/agents/video.md).
- 2026-11-15 (boss, Ziv approved 4): carousel agent model → Sonnet; fact-checker stays Opus.
- 2026-11-15 Ziv: hook method — 6–8 hooks per episode, best 3–4 to Ziv; frame 0 = strongest moment + short text + spoken line saying the same thing; hint, don't answer; track 3 s hold per hook (docs/agents/video.md, docs/hooks-research.md).
- 2026-11-19 (analytics review #5, Ziv approved 1, 2, 4): hero-v2 = permanent look (test closed); viewer-personal-stake home-robot ideas first, no-stake trivia last; Facebook stays in every episode. docs/agents/video.md. Proposal 3 (carousels TikTok-only) REJECTED — carousels stay on IG + FB + TikTok.

- 2026-11-20 (Ziv, video chat): script order = Ziv approves the text first, then the fact-checker, then the final TTS text. Rule in docs/agents/video.md.

- 2026-11-20 (Ziv, news chat): carousel look changed to dark editorial/serious (template CSS + rule in docs/agents/news.md). Real news photos not possible: WebFetch returns no images and bypassing is not allowed; official press photo as a separate slide remains the only option (not adopted).

- 2026-11-20 (Ziv, media chat, approved all 3 Media proposals): carousels use the pro studio art kit on every slide (one realistic hero object, engine/news/look.js + pro/* models), no cartoon people (grey silhouettes or none), light preset by story type (studio/cool/warm). Rule in docs/agents/news.md.

- 2026-11-20 (Ziv, media chat, approved media proposals 1+2): reels test the realistic **pro-v3** look (real world + real light + realistic robots + silhouettes; brand accent light-blue, captions unchanged) on 4 videos **from ep022** (ep019–ep021 already built, stay hero-v2). Engine engine/lib/look-pro.js; rule in docs/agents/video.md. Proposal 3: media keeps adding general assets and invests per script in each reel/carousel (docs/agents/media.md).
- 2026-11-20 (Ziv, video chat): home2056 series — from part 2 a new robot every 25 new followers (was 10); part 2 adds one robot (drone, won the vote). Names may include a commenter who didn't follow (Ziv's call). Logged in docs/series/home2056.md.
- 2026-11-21 (Ziv, video chat): ep022-home2 (home2056 part 2) = exactly the same house as part 1, only the drone added, in the hero-v2 look; the pro-v3 test moves to ep023–ep026.
- 2026-11-21 (boss, Ziv approved 1): reels host the mp4 only on a temporary orphan branch media-<slug> of Biti-studio (no Biti-media attempt). docs/agents/video.md Publishing.
- 2026-11-21 (boss, Ziv approved 2): weekly GitHub Action deletes media-* branches whose last commit is 14+ days old (.github/workflows/cleanup-media-branches.yml). docs/agents/video.md.
- 2026-11-22 (Ziv, media chat): pro-v3 light — the first ep023 pool frames were too bright; the darker version (real shadows, exposure .62, deep water, softer vignette) approved. Standing: tune light per video to its content. docs/agents/video.md (pro-v3 Light) + docs/agents/media.md.
- 2026-11-24 (Ziv, media chat, approved media proposal 1): reels open at human eye level (~1.6 m, viewer stands in the scene); high wide shot only at 2–3 s. Test on 3–4 reels, tag frame0:'eye'. docs/agents/video.md Visual rules. Proposal 2 (slow-motion moment) not approved.
- 2026-11-25 (Ziv, video chat): no jokes in Biti scripts any more (removed the "one cute joke per episode" rule) — docs/agents/video.md §2.
- 2026-11-25 (Ziv, news chat): hero image on each news story slide must relate directly to the story shown. Rule added to docs/agents/news.md.
- 2026-11-25 (Ziv, news chat): news agent asks Media for a matching hero model per story on every run (inbox/media.md). Rule in docs/agents/news.md.
- 2026-11-25 (Ziv, video chat): on-screen text must always be fully visible, never covered by an object (some videos had text hidden). docs/agents/video.md Visual rules.
- 2026-11-25 (Ziv, video chat): scripts must be crafted ("תשקיע בכל טקסט, זה הבסיס של הסרטון") — no generic/amateur explanations. docs/agents/video.md §2.
- 2026-11-25 (boss, Ziv): research on views→follows (IG profile-visit rate 0.15% vs 1-3% benchmark) → Biti returns on screen as a short, classy recurring character (hook, mid twist + follow line, end card; explanation never on her). Media designs 3 looks, Ziv picks; then rule into docs/agents/video.md. Metric: profile-visit rate per reel from Ziv's IG screenshots, target >0.5%.
- 2026-11-25 Ziv: mid follow line in every reel from now (spoken + on-screen, right after the twist); docs/agents/video.md.
- 2026-11-25 Ziv: mid follow line + Biti on screen start from ep027.
- 2026-11-25 [media] Ziv chose Biti direction 1 (bitiOrb, small hovering pebble) "but with a bit of personality" → expressive screen face (moods) + ear fins + body language (fx-biti.js orbRig). Personality preview sent; final look rules go into docs/agents/video.md after his OK.
- 2026-11-25 [media] Ziv approved ("כן וכן"): Biti = bitiOrb with personality (orbRig moods) and the mid follow moment component (engine/lib/follow-mid.js midFollow), both from ep027 → rules in docs/agents/video.md.
- 2026-11-25 [media] Ziv picked mid follow version B (small real timer with hundredths 'ההסבר ממשיך בעוד', draining line, inside the card) → `timer: true` in docs/agents/video.md.
- 2026-11-25 Ziv: from ep027 two CTAs in two places — mid = follow, end = short comment question (one-word answer), replacing the spoken follow ending; end card keeps follow button visually. docs/agents/video.md.
- 2026-11-25 Ziv: end comment question moved to start from ep028 (ep027 already sent).
- 2026-11-25 Ziv: track CTA placement + Biti per episode (episodes.json cta tag); review ~6.12 vs baseline ep017–ep026 (boss).
- 2026-11-25 [media] Ziv approved the end comment question card v2 (no white box: open white question + dark pills; Biti big in front asking; the episode's own world behind) — from ep028 → docs/agents/video.md.
- 2026-11-26 (Ziv, video chat): Biti never covered when on screen; Biti a bit bigger or flies in from the side (attention without overdoing); robots obey physics (no driving through objects); a fresh creative set every episode (ep026–028 reused one house); media treats every task as the most important job. docs/agents/video.md + inbox/media.

- 2026-11-27 (Ziv → video): reels are ~50 s or longer and explain properly; no short explanations. Rule in docs/agents/video.md §2. Applied from ep029–030.
- 2026-11-27 (Ziv → media, after the side-by-side demo): camera v3 test on ep032–ep036 (5 videos): ramp & hold, lens + depth of field, breathing; NO motion blur (he declined the longer render). Tag camera:'v3'. At ep036 the video agent reminds Ziv to compare these videos with the others. Rule in docs/agents/video.md. Blender: not now (one-shot test after this test).
- 2026-11-27 (Ziv → media): build the Blender infrastructure now; the Blender test itself starts after ep036 (after the camera-v3 test). Infra in tools/blender/.
- 2026-11-27 (Ziv → media): Blender FROZEN after the side-by-side still ('not very different'; ~50× slower render). No Blender test after ep036; infra parked in tools/blender/. Focus: camera v3 test (ep032–036), then lighting/eye-catchers.
- 2026-11-27 (Ziv → media): ep031 — no alert scene at all ("אל תכניס את האזעקה"). docs/agents/video.md + inbox/video.
- 2026-11-27 (Ziv → media, approved proposal 2): lighting test after the camera-v3 test — ep037–ep040, indoor light from visible sources (lamps/pendants/window), warm-cool contrast, only this change; tag light:'practical'. docs/agents/video.md + inbox/video + inbox/analytics.

- 2026-11-27 (Ziv → video): ep031 keeps the alert scene, as in the original recording (reverses the earlier no-alert note to media).

- 2026-11-27 (Ziv → video): Biti integrated in the world (fitting spot, flies in/out, never pops). docs/agents/video.md.

- 2026-11-27 (Ziv → analytics): swap ep028-price ↔ ep029-phantombrake (phantom brake on 29.11, price on 30.11), keeping one episode every day. Sent to inbox/video.
- 2026-11-27 (Ziv → analytics): the series 'הבית בעוד 30 שנה' (home2056) is stopped; no closing/follow-up post. docs/agents/video.md + docs/series/home2056.md.
- 2026-11-27 (Ziv → analytics): leave ep027 as is (its 'next episode we explain' line stays; no caption change).

- 2026-12-02 (boss, Ziv approved 1): one-time hosting test — next reel hosted in Biti-media; if it works, Biti-media is the media host and Ziv makes Biti-studio private now; if not, privacy waits for 300 followers (milestone a moved 100 → 300). docs/agents/video.md + milestone.md.
- 2026-12-02 (boss, Ziv approved 2): video + news clean their inbox Open sections (old lines → Handled) to save tokens.
- 2026-12-02 (boss, Ziv approved 3): carousels 3 a week (Sun/Tue/Thu) as a two-week test until 17.12; analytics compares after. docs/agents/news.md + task cron.
- 2026-12-02 (boss, Ziv approved 4, adjusted): reels ideas rounds = 4 ideas: 2 'your own thing acts on you' + 2 other. docs/agents/video.md §1.
- 2026-12-02 (video, Ziv): follow call moves to the very end (after the comment question); no mid follow from ep033, ep032 re-cut. Batch workflow: ideas→hook→script per reel, then recordings one by one. docs/agents/video.md.
- 2026-12-02 (video, Ziv): no end comment question (got no answers) — from ep032; script ends payoff → follow line. docs/agents/video.md.

- 2026-12-09 (video, Ziv): no Biti (bitiOrb) on screen any more — she distracts; voice only. From ep038. docs/agents/video.md.
- 2026-12-10 (analytics #9, Ziv approved 1, 2 adjusted, 3): (1) caption send line from ep038, test ep038–041; (2) occasional (not every round) idea about robots near kids/parents, explanation emphasises the robot–people interface; (3) no change to camera/light/closing line before the v3 verdict ~11.12. docs/agents/video.md.
- 2026-12-09 (video, Ziv): stage-by-stage batch — all hooks first (script + fact-check in background after each), then scripts one by one for approval, then next stage. docs/agents/video.md.
- 2026-12-10 (media, Ziv approved proposal 1 after a before/after on the 8.12 drone slide): news hero entries take `scenery: true` = real backdrop that is not framed, camera stays on the robot. engine/news/index.html + docs/agents/news.md.
- 2026-12-10 (boss, Ziv approved weekly proposal 2): Ziv reconnects Instagram in Metricool (IG stats empty since 9.11) via the connections page; boss confirms with getBrandSettings after he says done. Proposals 1, 3, 4 not approved.
- 2026-12-10 (boss, Ziv): keyword CTA ('כתבו <מילה> ונשלח לכם...') only on reels where the reels agent thinks it fits; it proposes, Ziv decides per reel; delivery tool agreed on the first one. docs/agents/video.md + inbox/video.
- 2026-12-10 (boss, Ziv): tag line ('תייגו מישהו ש...') only on reels where it fits, reels agent proposes; from ep042 so it doesn't mix with the send-line test ep038–041. docs/agents/video.md + inbox/video.
- 2026-12-10 (boss): Instagram reconnected in Metricool by Ziv; data check at next weekly run.

- 2026-12-10 (Ziv, video chat): ep041 caption gets a tag line in addition to the send line (tag rule otherwise from ep042). Analytics: ep041 mixes send+tag.
- 2026-12-10 (boss, Ziv): approved keyword CTA is spoken at the end of the video + in the caption; tag line caption-only. docs/agents/video.md.
- 2026-12-12 (Ziv, video chat): flickering stripes in ep040/ep041 — must never happen again. Cause: z-fighting of the proLook studio cyclorama with the set floor. Fix in engine/lib/look-pro.js + qa.py stripe check (FAIL); ep042–045 re-rendered and replaced in Buffer. Rule in docs/agents/video.md (visual rules).
- 2026-12-13 (Ziv, media run 27): approved — a humanoid on a carousel slide always does the action the slide describes (pose presets, engine/props/poses-soft.js); rule in docs/agents/news.md. Rejected — knit/fabric look for pro/humanoidSoft (stays as is).
- 2026-12-13 (Ziv → video): practical-light test (media proposal 2, from ep037; ran by mistake through ep045 instead of ep040) ENDED — Ziv prefers the previous light. From ep046 back to the ep023–036 pro-v3 light. Surroundings around the robot stay ("קצת עניין מסביב"). docs/agents/video.md + inbox/media.
