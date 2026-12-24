# Progress

## Current state

**Phase 4 (Foundations) in progress, started 2026-12-24 after Leon approved Phase 3.** Written lessons: `m01-l01-one-server-app`, `m01-l02-requirements`, `m01-l03-reliability`, `m01-l04-describing-load`, `m01-l05-latency-throughput-percentiles`, `m01-l06-availability-nines`, `m01-l07-maintainability`, `m01-l11-vertical-horizontal-scaling`.

## Next step

Continue M01 in suggested order: **`m01-l08-estimation-numbers`**, then `m01-l09` … `m01-l10`, `m01-l12`, `m01-l13`. Each lesson matches the sample: all template blocks, at least one interactive visual, worked numbers checked by running them, glossary wording through `<Term>`, references through `<LessonLink>`, `recall` topics for prerequisites, and a video with voice for lessons on the video list.

## Finished

### Phase 0

- Project: Vite 8, React 19, TypeScript 6.0 (strict), Tailwind CSS 4, React Router 8, MDX 3, React Flow 13 (`@xyflow/react`), Motion 15, Recharts 3, Remotion 4 + `@remotion/player`, Zustand 5, MiniSearch 7, Shiki 4, Vitest (now 4.1), Playwright 1.66, ESLint 10 + typescript-eslint.
- Folder structure from CLAUDE.md section 4.
- `.gitignore` with `.env`, `book/`, `.cache/`, `node_modules/`, `dist/` (verified with `git check-ignore`).
- Self-hosted Bangla font: Noto Sans Bengali via `@fontsource` (bundled by Vite, no CDN). Body 17px, line height 1.8, `70ch` prose width token.
- `scripts/extract-books.ts`: PDF → one text file per chapter in `.cache/books/<book>/`, using the PDF outline. `--list` shows chapters without writing. Tested with `--list`; full extraction is left for Phase 1.
- `scripts/generate-voice.ts`: Fish Audio and ElevenLabs behind one `VoiceProvider` interface; per-scene audio, duration measured with `music-metadata`, `manifest.json` with text hash/provider/voice/model, reuse across providers, `--dry-run`, `--force`, `--pending`, `--check` (no credit used), `--sample`; credit check before start, rotation on finished credit, 3 retries with backoff for rate limits, setup errors reported and not hidden, "Pending voice" section kept in this file.
- `scripts/validate-content.ts`: template sections and order, banned phrases (placeholders, book references, "সহজ", "obviously"), quiz 5-8 with one correct option and an explanation for every option, interview 5-8 with all fields, prerequisites exist, video files when `hasVideo`, and a scan of `src/` for secret access.
- Tests: 29 unit tests (voice planning, error classification, pronunciation map, pending list, validator) and one App smoke test; one Playwright smoke test at 375px and 1440px (`npm run test:e2e`).
- All of `typecheck`, `lint`, `test`, `validate`, `build` pass.

### Phase 1

- `npm run books:extract` ran: 22 + 19 outline sections into `.cache/books/`. Only 3% (DDIA) and 1% (SDI) of pages have almost no text (blank or image pages). No OCR needed.
- `src/content/curriculum.ts` is the single source of the course order: **211 lessons in 17 modules (about 55 hours), 53 design problems, 6 build projects, 28 video lessons**. `docs/CURRICULUM.md` is generated from it with `npm run curriculum`.
- `docs/COVERAGE.md`: 230 book concept rows (DDIA chapters 1-12, SDI chapters 1-16), each mapped to a lesson or problem ID. 105 lessons teach book ideas; 152 lessons, problems and projects are `not in books` (generated list).
- Tests added: curriculum (unique IDs, module prefix, prerequisites earlier in order, 10-20 minutes, exactly the 28 video topics of CLAUDE.md 8.2, 53 problems, 6 projects) and coverage (every referenced ID exists, every skip/merge has a reason, every chapter mapped). 41 tests pass.
- `validate-content.ts` now checks each lesson's `meta.ts` against its curriculum entry (title, level, minutes, video, prerequisites). Prerequisites must exist in the curriculum but need not be written yet.

### Phase 2

- App shell: header with search (Ctrl+K or /), theme toggle (light / dark / system, applied before first paint), desktop sidebar and mobile drawer, skip link, scroll restoration, error page.
- Pages: Home (continue where you left off), Module, Lesson (section list, bookmark, complete, notes, previous / next), Problems, Projects, Interview Practice (random questions by module and level), Glossary (from `docs/GLOSSARY.md`), Progress (per module, review list, bookmarks, export / import / reset JSON).
- Content registry: a lesson is shown only when its folder has `meta.ts`; everything heavy is lazy-loaded.
- Shared components: Callout, Term, Recap, Calc, CodeSample (Shiki, light and dark), TradeoffTable; FlowDiagram (React Flow, step player with Play / Pause / Next / Previous / Reset, Bangla step text, component info panel with what / why / if it fails, full screen, fixed colors and icons per component type); simulation frame and controls with a Recharts chart (simplifications always listed); Quiz and interview cards; Remotion video player with captions toggle and per-scene audio from `public/audio/<lesson>/manifest.json`.
- Dev-only component gallery at `/dev/components` (not in production build).
- Browser check at 375px and 1440px, light and dark: no console errors, no horizontal overflow, diagram / simulation / quiz / video / search / theme all exercised.
- Bugs found in the browser and fixed: MDX plugin compiled `.md?raw` imports, which broke the Glossary page and search (now `mdExtensions: []`, `?raw` excluded); diagram nodes touched the edges (xyflow 13 reads a bare padding number as pixels, now `'24px'`, plus refit on resize); mobile header wrapped (short name below 640px); video captions overlapped player controls.
- Tests: 76 unit / component tests, 10 Playwright tests (4 pages + search at two widths). All of `typecheck`, `lint`, `test`, `validate`, `build`, `test:e2e` pass.

### Phase 3

- Lesson `m01-l11-vertical-horizontal-scaling` (18 min): all 15 template blocks; teaches scale up vs out, the four limits of vertical scaling, shared-memory / shared-disk / shared-nothing, NUMA in one line, stateless app tier vs stateful database, mixing both, elastic vs manual scaling, rethinking at every 10x, and capacity planning with headroom and N+1.
- Interactive diagram (7 steps: one server, overload, scale up, failure, scale out, failover, shared database) and a scaling lab simulation (traffic slider, strategy, machine size or server count, fail one machine, cost-vs-traffic chart). Model in `scaling-model.ts` with 8 unit tests; all numbers are labelled assumptions.
- Video: 8 scenes, 87.7 s of audio (91.7 s with padding), captions one sentence at a time. Voice: ElevenLabs `eleven_v3`, 1,193 characters of free credit (about 7,670 left). A Fish `s3-pro-free` sample was made first in `.cache/voice-sample/sample-fish.mp3` (9.3 s) to confirm the API.
- Quiz: 7 questions, every option explained. Interview: 7 questions, easy to hard. 14 glossary terms added.
- Shared improvements: `<LessonLink>` (a link if the lesson is written, otherwise its title and module as text) and prerequisites shown on the lesson page; video scene kit `PacketStream`, `WaitingLine`, `VideoChip`, `pointOnPath`, `streamDots`; captions split into sentences (`captionChunks`, `captionAtFrame`); chart `marker`, `formatY` and step curves; React Flow uses theme tokens in dark mode; prose styles moved to the components layer so utilities win.
- Validator additions: `<LessonLink>` ids must exist and plain markdown links to `/lessons/` are refused; every `<Term>` must use the exact GLOSSARY wording; displayed Node code in lesson MDX or `code.ts` may mention `process.env`.
- Bugs found and fixed: search never finished building (the MDX plugin compiled `index.mdx?raw`, because `@mdx-js/rollup` strips the query before its filter; now `?raw`/`?url` ids are skipped); MDX removed indentation from multi-line code props (code now lives in `code.ts`); the intermittent Vitest failure (see Decisions).
- Browser check on the production build at 375px and 1440px, light and dark: no console errors or warnings, no horizontal overflow; diagram steps, component info (mouse, keyboard, touch), simulation (every state checked against the hand calculation), quiz, video with audio all exercised.
- Checks: typecheck, lint, 93 unit tests, validate, build, 14 Playwright tests all pass.
- **Follow-up (Leon's request): prerequisite topics link to the exact section, with a way back.** `meta.ts` can list `recall: { label, lesson, section? }[]`; the lesson header shows them as chips ("আগে জানা থাকলে ভালো…"). A chip or any `<LessonLink id section>` opens the target lesson at that H2/H3 heading. The target then shows a sticky "← ফিরে যাও: <lesson>" bar; it (or the browser's back button) returns to the exact scroll position, saved in `sessionStorage` because lesson content loads lazily and the router's own restoration runs too early. Unwritten targets show as muted dashed chips with a note, and become links automatically once written. The validator checks that every recall lesson is a prerequisite and in the curriculum, and, once the target is written, that the section heading exists (`checkSectionLinks`, `mdxSectionHeadings`). Tested in the browser with a temporary target lesson (removed afterwards) at 375px and 1440px, light and dark: section lands below the bar, bar stays visible, scroll restored by both the bar and browser back, no bar on a direct visit. Checks: 100 unit tests, 16 Playwright tests, validate, build pass.

### Phase 4

- **Leon's request (2026-12-24): code samples in Node.js and Python (FastAPI).** `<CodeSample python={...}>` shows Node.js / Python (FastAPI) tabs (keyboard: arrow keys); the choice is stored in settings (`codeLanguage`) and applies to every sample. A Python-only note appears on the Python tab. Python highlighting added to Shiki. l01 and l11 got Python versions of their server code; every later lesson gives Python versions for server-side samples (commands like `dig`/`curl` stay single). Leon also asked to keep the learning order strictly; lessons are written in curriculum order.
- **`m01-l02-requirements`** (12 min, not in books): functional vs non-functional with the shop's list, in/out of scope, the main non-functional kinds with numbers (table), turning vague words into the four parts of a measurable requirement, per-feature targets, conflicting requirements and priority, constraints and assumptions, numbers → design. Interactive: requirement sorter (10 statements, functional / vague / measurable, feedback for each) and a target planner (availability, latency, peak traffic, exact stock → downtime budget and design pieces with links; `requirements-model.ts`, 6 tests). Worked example: downtime cost 69.4 taka per busy minute; 99% → 99.9% saves up to 27,000 taka for 7,200 taka of servers, 99.99% saves only 2,700 more. 3 code samples with Python versions (targets as numbers, p95 check script, acceptance tests). Quiz 7, interview 6, 5 glossary terms.

- **`m01-l01-one-server-app`** (12 min, no video): the course's running example introduced; what a server and a client are; the request journey (DNS → IP → HTTP request → app → database → response); web (HTML/JS first, then JSON) vs mobile (JSON only) on one API; what runs inside one machine; the standard building blocks (database, cache, search index, message queue, batch processing), blurred boundaries (Redis, Kafka) and the app's job of keeping them in sync (DDIA 1); why one server is right at the start; five ways it breaks. Diagram: 8-step request journey inside a dashed "one server" box. Simulation: app, database and a monthly report sharing one 2 vCPU machine, with the single Node core as a second limit (`one-server-model.ts`, 6 tests; all numbers assumptions). Worked example: 100 customers → 0.33 req/s at peak, 3.3 with a 10x burst (0.7% of capacity); disk 1.08 GB a year, logs the largest part. 3 code samples (Express serving API + images + React build with MongoDB on localhost; `dig` + `curl -i`; a CPU/RAM/disk check). Quiz 7, interview 7, 11 glossary terms added. COVERAGE rows (DDIA 1 building blocks, SDI 1 single server) done.
- Shared improvements: diagram **groups** (`DiagramGroup`, dashed labelled boundary such as "one machine", drawn behind nodes, not clickable); a **`disk`** component type ("Local Disk") so a machine's own disk is not shown as object storage; **remark-gfm** enabled so lessons can use markdown tables.
- Browser check (production build, 375px and 1440px, light and dark): no console errors or warnings, no overflow; all 8 diagram steps, chip info by tap and by keyboard Enter, simulation states equal the model tests (100 users 2%; 3,000 users 60% Node core; with report 85% whole CPU, max 4,000; 4,500 with report overloaded; 5,000 users Node core 100%; server down).
- Checks: typecheck, lint, 106 unit tests, validate (2 lessons), build, 18 Playwright tests pass.

- **`m01-l03-reliability`** (15 min, DDIA 1): what "working correctly" means; fault vs failure; fault tolerance for chosen fault kinds; hardware faults (MTTF, RAID, dual power, machine redundancy, cloud VMs vanishing, rolling upgrades, independence); software faults (bad input on every copy, runaway resource use, slow dependency, cascading failure, dormant assumptions, mitigations incl. self-checks); human errors (config errors the leading cause; design, sandbox, tests, gradual rollout, rollback, telemetry, training); chaos engineering; prevention for security; conscious corner cutting. Diagram: 6-step cascade from a slow SMS provider. Simulation: fault injection lab, 4 faults × 6 protections (`fault-model.ts`, 5 tests). Worked numbers: 10,000 disks at 30-year MTTF ≈ 0.91 a day; one disk 3.3%/year, 15.6% in 5 years; independent vs correlated two-server downtime (2.6 s vs 43.2 min a month). Code with Python versions: timeout + queue fallback, input validation (zod / Pydantic), invariant self-check. Quiz 7, interview 7, 8 glossary terms. 4 COVERAGE rows done.

- **`m01-l04-describing-load`** (14 min, DDIA 1): "scalable" alone means nothing, ask which load grows how; load parameters (table: peak req/s, read:write ratio, concurrent users, data size, cache hit rate, work per request); average vs peak and rare extremes; same users, different load (shop vs chat); followed-sellers feed: pull (150,000 lookups/s), push/fan-out (10,000 writes + 3,000 reads), big brand 400k followers (10 s at 40k spare writes/s), hybrid (9,000 lookups); the real parameter is followers × posting frequency distribution. Our own marketplace example, no book figure. Diagram: 6-step pull/push/celebrity/hybrid. Simulation: fan-out lab (`fanout-model.ts`, 5 tests). Worked numbers: 17.4 vs 50 req/s, Eid 200 req/s; 11.5x work pull vs push; 2 GB of feed lists; 6,000 vs 20 lakh writes. Code with Python versions: load report from access log, push with Redis lists, hybrid merge. Quiz 7, interview 6, 5 glossary terms. COVERAGE row done.

- **`m01-l05-latency-throughput-percentiles`** (18 min, DDIA 1): two performance questions; throughput (batch) with a Node core estimate and Little's Law; latency = response time in this course, with the stricter "waiting only" meaning explained; response time parts (network, queueing delay, service time); response time as a distribution; mean vs median vs p95/p99/p999, tail latency, why the slowest customers matter and why p99.99 is rarely worth it; causes of random slowness; utilization and queueing (M/M/1: 1/(μ−λ)); head-of-line blocking; tail latency amplification; measure client-side, open-loop load tests, rolling windows; percentiles cannot be averaged, merge histograms; percentiles in requirements/SLOs (link to m12-l09). Headings "Latency", "Throughput", "p95 আর p99" match m01-l11's recall. Visuals: response-time breakdown diagram (5 steps), percentile lab (100 requests, SVG bars), queue lab (M/M/1 with chart), tail lab (`latency-model.ts`, 9 tests). Worked numbers: 444/160/200/3,000 ms; 64% of 20-page sessions; 20/50/100/200 ms and p99 460 ms; 9.6/39.5/63.4%; Little's Law 50 in flight, DB pool caps at 133 req/s. Code with Python versions: per-route percentile middleware, histogram merge vs averaging (output verified by running both versions), closed vs open loop load test. Quiz 7, interview 7, 8 glossary terms (Utilization's first lesson moved to l05). 2 COVERAGE rows done.

- **`m01-l06-availability-nines`** (14 min, SDI 2 + own material): measuring availability by time and by request (5xx only, per route; slow = down); nines table (year/month/week/day); what each nine takes (human response vs automation); series multiply, the whole is never better than the weakest part; parallel copies 1 − (1−a)ⁿ with independence, load balancer and failover caveats; MTBF/MTTR and the three parts of recovery; liveness vs readiness health checks; error budget; SLAs of providers (credits, not lost sales; check the provider page). Interactive: nines converter, checkout availability lab (app servers, DB replica, SMS via queue, second payment gateway; weakest part highlighted), repair lab (`availability-model.ts`, 9 tests). Worked numbers: December 99.915%; 0.999³ = 99.7% (129.5 min); 2 × 99% = 99.99%; lab end state 99.977% (9.8 min); 720/721 vs 720/720.1. Code with Python versions: liveness/readiness endpoints with Mongo ping and timeout, request-based availability per route, error budget (outputs verified by running). Quiz 7, interview 6, 7 glossary terms. COVERAGE row done.
- Shared: markdown tables in lessons are wrapped in a keyboard-focusable horizontal scroll region (`Table` in `mdx-elements.tsx`), so wide tables no longer overflow at 375px.

- **`m01-l07-maintainability`** (16 min, DDIA 1; curriculum estimate raised from 12): where the cost goes and technical debt; legacy; the three principles; operability (ops duties incl. preserving knowledge; the seven ways a system helps: visibility, automation, no single machine, docs and runbooks, defaults with override, self-healing with manual control, predictability); simplicity (symptoms, big ball of mud, bug risk), essential vs accidental complexity; abstraction (languages, SQL, PaymentProvider; good abstractions are hard; premature abstraction); evolvability (TDD, refactoring, agile; system-level pull→push migration with a percentage flag); measuring (lead time, deploy frequency, change failure rate, MTTR). Visuals: payment abstraction diagram (5 steps, scattered vs interface), incident lab (6 ops tools × 3 incident kinds), change-cost lab (`maintain-model.ts`, 7 tests). Worked numbers: 255 vs 25.5 min/month (99.41% vs 99.94%); 28 vs 11 tests, 14 h vs 5.5 h; 1% flag limits a 10-minute bug to 18,000 instead of 18 lakh feed opens. Code with Python versions: JSON logs with request id (pino / ContextVar), PaymentProvider + adapter + registry (Protocol), hashed percentage feature flag (both versions run: 1,970 of 10,000). Quiz 7, interview 6, 9 glossary terms. COVERAGE row done.

### Skipped book content (approved by Leon 2026-12-24)

| Book | What | Why |
|---|---|---|
| DDIA 2 | Datalog | Academic query language, almost unused in app development; the rule idea is shown through Cypher |
| DDIA | Preface, part openers, index, colophon | No concepts |
| SDI 16 | "The learning continues" (lists of articles and blogs) | Link list only; the app must not send the learner elsewhere |
| SDI | Forward, afterword | No concepts |

Merged with a short treatment instead of a full lesson: IMS/CODASYL history (one paragraph in `m05-l01`), MongoDB mapReduce (taught via aggregation pipeline in `m05-l04`), SPARQL (comparison in `m05-l05`), SDI's consistent hashing "problem" (it is the lesson `m10-l11`).

## Checks done in Phase 0

- `book/`: both PDFs present and have a text layer (no OCR needed).
  - *Designing Data-Intensive Applications*, Martin Kleppmann, 613 pages, outline gives Preface, 12 chapters, Glossary.
  - *System Design Interview: An Insider's Guide*, Alex Xu, **Second Edition** (this is Volume 1, 16 chapters, 269 pages).
- `.env` variable names present: `FISH_API_KEY`, `FISH_VOICE_ID`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`. `VOICE_PROVIDER` is not set, so Fish is tried first. Values were never printed.
- `npm run voice -- --check` (no credit spent):
  - Fish Audio: key valid, model `s3-pro-free` accepted, voice found (labelled `en`; kept as instructed).
  - ElevenLabs: free tier, 8,864 characters left at check time, voice found. The key lacks `models_read`, so Bengali support of the model cannot be verified at runtime (see Known problems).
- Node v25.5.0, npm 11.8.0.

## Known problems

1. **ElevenLabs key permissions:** the key is restricted and lacks `models_read`. The script then falls back to `eleven_v3`, which the ElevenLabs docs (checked 2026-12-24) list as supporting Bengali. To get the runtime check CLAUDE.md asks for, Leon can enable "Models: read" (and keep "User: read", "Voices: read", "Text to Speech") on the key in the ElevenLabs dashboard. Free, no billing.
2. **Node 25:** Vitest was downgraded to 4.1 (supports Node 24+). Node 24 LTS is still the safer choice.
3. **Fish Audio has no credit-balance API**, so the script cannot check remaining free usage before a lesson. It relies on HTTP 402 to detect finished credit, then switches to ElevenLabs.
4. **Mobile diagrams:** at 375px a wide diagram (5 columns) fits the width, so node labels are small. The step text and component buttons below it carry all the information; full screen in landscape shows it well. Revisit if Leon finds it hard to read.
5. **Voice accent not checked by ear:** the audio could not be listened to here. Leon should play the lesson video and the Fish sample and say if the accent or the mixed Bangla-English sounds wrong.
6. **Large lazy chunks:** video player about 386 kB, chart about 411 kB, diagram about 235 kB. They load only on pages that use them.

## Decisions

- **TypeScript 6.0.3, not 7.1:** typescript-eslint supports TypeScript `<6.1`. Upgrade when it supports 7.
- **Fish model `s3-pro-free`, not `s2.1-pro-free`:** Fish docs (checked 2026-12-24) say `s3-pro-free` replaces `s2.1-pro-free` and is the $0 developer-tier model. Unknown model names are billed as paid `s3-pro`, so the script refuses any Fish model whose name does not end in `-free`. Override with `FISH_MODEL` in `.env`.
- **ElevenLabs model:** chosen at runtime from `GET /v1/models` (preference `eleven_v3`, `eleven_v4`, `eleven_v4_turbo`), must list `bn`. `eleven_multilingual_v2` and `eleven_flash_v2_5` do not support Bengali. Override with `ELEVENLABS_MODEL`.
- **No overage:** before each ElevenLabs scene the script compares the scene's character count to the remaining quota and switches instead of going over.
- **ElevenLabs error codes** for finished quota are not in its public docs; the classifier matches `quota_exceeded`, `payment_required` and similar markers. This is an assumption, covered by unit tests.
- **Vite `envPrefix` is `VITE_PUBLIC_`**, so even a mistaken `VITE_` variable never reaches the browser bundle. ESLint also forbids `process.env` in `src/`.
- **Curriculum as code:** `src/content/curriculum.ts` drives `CURRICULUM.md`, the sidebar order (Phase 2) and the validator, so they cannot drift apart.
- **Lesson ID format:** `m<NN>-l<NN>-<slug>`; problems `p<NN>-<slug>`; projects `proj<NN>-<slug>`. The lesson number is its position in the module (tested).
- **Sample lesson ID:** `m01-l11-vertical-horizontal-scaling`. Its prerequisites (`m01-l05`, `m01-l10`) are written in Phase 4; the sample links to them in the suggested order.
- **Build order vs reading order:** ⭐ problems in Phase 5 that need a later-phase lesson (for example `m10-l11-consistent-hashing` for p06, `m10-l17-unique-ids` for p01, `m10-l15-saga` for p17, `m10-l20-geohash` for p24) get that lesson built first, fully, and the move is noted here. ⭐ AI problems (p38, p39, p40, p45) are built in Phase 7 after M16.
- **Problems added beyond CLAUDE.md's 50:** p51 Google Maps, p52 Distributed Email, p53 Nearby Friends. Every SDI design chapter was already in the list of 50 except consistent hashing, which is a lesson.
- **Placement changes** (quorum into M05, fencing tokens into M09, splits of M10/M14 items) are recorded in `COVERAGE.md` under "Curriculum items placed differently".
- **Voice sample** (`npm run voice -- --sample`) is not run in Phase 0; it runs before the first real video in Phase 3, as CLAUDE.md says.

- **Vitest 4.1, not 5:** supports Node 24+, removes the engine warning on Node 25.
- **React Flow attribution kept** (hiding it is meant for paying users).
- **Remotion:** `acknowledgeRemotionLicense` set on the Player. Remotion is free for individuals and companies up to 3 people; a larger company would need a paid license.
- **Node 25 localStorage:** the test setup adds an in-memory Storage because Node 25's own global `localStorage` lacks `clear()`.
- **xyflow 13 fit padding** is given in px (`'24px'`).

- **Vitest "reading 'config'" failure, root cause found and fixed:** when the shell started in `d:\...` (lower-case drive), Vitest's root was lower-case while Node resolved `node_modules` as `D:\...`, so two copies of the runner were loaded. `vite.config.ts` now sets `root` with an upper-case drive letter. Verified from a lower-case path: 93 tests pass.
- **Voice provider for the sample:** the script starts with the provider that can confirm it will finish the whole lesson (CLAUDE.md rotation rule 1). Fish cannot report remaining usage, so ElevenLabs was chosen while its free credit lasts; Fish takes over when it runs out. If Leon prefers Fish's voice, set `VOICE_PROVIDER=fish` and regenerate with `--force`.
- **Lesson code samples live in `code.ts`** next to `index.mdx`, because MDX changes indentation inside multi-line attribute strings.
- **Machine prices and capacities in the sample are assumptions** ($20 per vCPU per month, load balancer $20, throughput per vCPU falling with size); the lesson and the simulation say so.
- **Line endings:** all source files are LF; `.gitattributes` keeps them LF.
- **Second Vite dev server:** Vite 8 refuses to start a second dev server for the same project while Leon's runs on 5173, so browser checks use `vite build` + `vite preview --port 5199`.

- **Section names promised by m01-l11's recall list:** when `m01-l05-latency-throughput-percentiles` is written it must have H2/H3 headings exactly "Latency", "Throughput" and "p95 আর p99" (the validator fails otherwise). Every later lesson should fill `recall` the same way.
- **Broken build "useCallback of null" (resolved):** caused by the lower-case drive letter, not a cache race; fixed by `scripts/upper-drive.mjs` (see below).

- **remark-gfm added** (small, standard MDX plugin) so lesson text can use markdown tables; rendered tables use the existing `.prose-lesson table` styles.
- **Diagram groups are drawn without fill**, so edges inside them stay visible, and are hidden through `hiddenNodes` like any node.

- **Drive-letter wrapper `scripts/upper-drive.mjs`:** `dev`, `build`, `preview`, `test` run through it. With a lower-case `d:\` working directory Node loads some modules twice: Vitest failed with "reading 'config'", and `vite build` bundled two copies of React ("Cannot read properties of null (reading 'useCallback')"). This was the real cause of the "one-off broken build" noted earlier. The wrapper starts the tool with an upper-case drive letter.

## Pending voice

Lessons whose video works with captions only, until audio is generated (`npm run voice:pending`).

- (none)
