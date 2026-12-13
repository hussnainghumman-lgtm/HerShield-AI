# HerShield AI — AI Evaluation & Prompt Engineering Review

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** AI Evaluation & Prompt Engineering Review  
**Version:** 1.1  
**Date:** 13 December 2026  
**Evaluated Components:**  
1. **Runtime AI Feature:** Unified Gemini Safety & Wellness Assistant (`/api/ai/chat`, `/api/ai/chat/stream`)  
2. **AI-Assisted Development Workflow:** Iterative prompt-driven engineering (`Phase 1` → `Phase 2 Final`)  
**Date Updated:** 11 December 2026

---


## Primary Evaluation — AI-Assisted Development Prompts

The main purpose of this evaluation is to assess the AI agent as a development tool: how well it interpreted instructions, produced useful artefacts, supported corrections and contributed to a working application. Runtime assistant evaluation is supplementary. The original evaluation sections are retained below.

### A. Methodology and evidence

Each numbered entry in `Specifications.md` is evaluated against `Development_Logs.md`, the original evaluation and available repository artefacts. Entries 1–3 are reconstructed; entries 4–27 are recorded prompts (entry 21 includes a follow-up confirmation). The output descriptions are retrospective summaries, not transcripts of AI replies. A later feature does not establish that an individual prompt succeeded on its first attempt.

Assessment categories: **Reported implemented** means the documented output matches the objective; **Supported by phase records** means phase-level evidence exists but the original prompt is reconstructed; **Partially evidenced** means related work exists but the individual response is unavailable; **Not assessable** means the response or outcome is not sufficiently recorded. These are evidence classifications, not independently measured grades.

Exact AI prompt execution duration is not recorded for any of the 27 entries. Build, lint, test and runtime response timings are distinct metrics and must not be substituted for prompt duration. No new tests were executed for this review.

### B. Phase 1 — Foundation

#### Prompt 1 — Establish the full-stack safety platform

**Recorded prompt entry:** **Initial Platform Build Prompt (Reconstructed from Phase 1 Artefacts):** Build **HerShield AI**, a privacy-first Women's Safety, Education & Empowerment web platform using React, Vite, Tailwind CSS, Express, Firebase Authentication, Cloud Firestore, and Gemini AI—featuring One-Tap Emergency SOS, Trusted Contacts (`users/{uid}/contacts`), 10 Safety Resources, 8 Education Modules, Women's Health Hub, Quick Exit decoy screen (`Esc` twice -> `/focus-notes`), 100-user fictional demo seed script, and Phase 1 architecture/UML diagrams.

| Evaluation criterion | Assessment |
|---|---|
| Objective | Establish the full-stack safety platform |
| Documented AI output | Foundation, Firebase authentication, contacts, safety pages, seed script and diagrams (Log 1). |
| Strengths | Broad functional coverage and server-side AI integration. |
| Areas for improvement / recommended correction | Reconstructed prompt; original acceptance criteria and initial failures unavailable. |
| Verification evidence | Log 1; source artefacts |
| Final assessment | Supported by phase records |
| AI prompt execution duration | Not recorded |

### C. Phase 2 — Core development

#### Prompt 2 — Introduce relational clinical tracking

**Recorded prompt entry:** **Polyglot Database & Clinical Tracker Prompt (Reconstructed from Phase 2 Artefacts):** Upgrade the platform with Google Cloud SQL (PostgreSQL + Drizzle ORM) implementing a normalized 3NF schema (`users` and `pcos_logs`) authenticated via Firebase Admin Bearer tokens, distinguishing explicit `0` from `null`, plus interactive SVG symptom analytics and printable clinician reports.

| Evaluation criterion | Assessment |
|---|---|
| Objective | Introduce relational clinical tracking |
| Documented AI output | PostgreSQL/Drizzle tables, authenticated operations, validation, charts and printable reports (Log 2). |
| Strengths | Connects database design to clinical requirements. |
| Areas for improvement / recommended correction | Specify migration and per-user isolation acceptance tests. |
| Verification evidence | Log 2; schema and validation files |
| Final assessment | Supported by phase records |
| AI prompt execution duration | Not recorded |

#### Prompt 3 — Add real-time maps, languages and offline support

**Recorded prompt entry:** **Real-Time Location, Maps, 8-Language i18n, Voice & PWA Prompt (Reconstructed from Phase 2 Artefacts):** Add continuous GPS live tracking (`/track/:sessionId` SSE rooms in ephemeral memory), Leaflet + OpenStreetMap Overpass/Nominatim nearby help & OSRM walking routes, 8-language localization with RTL (`ar`, `ur`), Voice-to-Text dictation, unified streaming Gemini AI chat with failover, and Workbox PWA offline support.

| Evaluation criterion | Assessment |
|---|---|
| Objective | Add real-time maps, languages and offline support |
| Documented AI output | RAM-only sharing, mapping, SSE chat, localization and PWA (Log 2). |
| Strengths | Integrates multiple technologies with privacy-aware storage. |
| Areas for improvement / recommended correction | Large scope; separate feature-level acceptance tests and offline scenarios. |
| Verification evidence | Log 2; final verification is aggregate |
| Final assessment | Supported by phase records |
| AI prompt execution duration | Not recorded |

### D. Phase 2 Final — Refinement and verification

#### Prompt 4 — Extend the existing tracker with flow and focus mode

**Recorded prompt entry:** *"Best Future Upgrade (After This Push): Instead of building a separate tracker page, the cleanest v2 improvement is simply adding Menstrual Flow (None / Spotting / Light / Medium / Heavy) and Focus Mode (Cycle & PCOS / Perimenopause / Postpartum) directly into your existing tracker so everything stays in one printable doctor report. can you do this now"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Extend the existing tracker with flow and focus mode |
| Documented AI output | Both fields added to schema, tracker and printable reports (Log 3). |
| Strengths | Specific values and reuse of existing tracker. |
| Areas for improvement / recommended correction | Specify migration/backfill and report acceptance checks. |
| Verification evidence | Log 3 item 1; Tier B benchmark only |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 5 — Assess publication readiness

**Recorded prompt entry:** *"can i publish now?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Assess publication readiness |
| Documented AI output | No individual AI reply or publication result recorded. |
| Strengths | Raises release readiness before publishing. |
| Areas for improvement / recommended correction | Ask for explicit build, security and deployment checklist. |
| Verification evidence | No turn-specific evidence |
| Final assessment | Not assessable |
| AI prompt execution duration | Not recorded |

#### Prompt 6 — Highlight emergency numbers

**Recorded prompt entry:** *"In immediate danger (Germany & EU), call 112 (Emergency) / 110 (Police) directly. can you make it more visible or highlighted? what do you think"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Highlight emergency numbers |
| Documented AI output | High-contrast callout and direct dial links (Log 3). |
| Strengths | Clear user-facing safety requirement. |
| Areas for improvement / recommended correction | Specify contrast, keyboard access and regional tests. |
| Verification evidence | Log 3 item 2; Tier B benchmark only |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 7 — Add women-only accommodation to maps

**Recorded prompt entry:** *"in near by help can we add women only hotel or accomodation on map?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Add women-only accommodation to maps |
| Documented AI output | Women-only discovery filters and later external fallback (Log 3). |
| Strengths | Extends relevant nearby services. |
| Areas for improvement / recommended correction | Specify verified tags and handling of incomplete coverage. |
| Verification evidence | Log 3 item 3; final tests reported |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 8 — Rename tracker for broader symptom coverage

**Recorded prompt entry:** *"Open PCOS Symptom Tracker. can we modify this as we are using multiple symptom tracker?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Rename tracker for broader symptom coverage |
| Documented AI output | Surface labels renamed to Women’s Symptom Tracker (Log 3). |
| Strengths | Aligns interface with multiple focus modes. |
| Areas for improvement / recommended correction | List all labels and translations requiring updates. |
| Verification evidence | Log 3 item 1 |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 9 — Request improvement suggestions

**Recorded prompt entry:** *"what do you think we can improve?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Request improvement suggestions |
| Documented AI output | Exact recommendation response unavailable; prompt 10 refers to numbered suggestions. |
| Strengths | Encourages iterative review. |
| Areas for improvement / recommended correction | Ask for prioritized recommendations with explicit acceptance criteria. |
| Verification evidence | Prompt 10 provides indirect evidence |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 10 — Implement selected improvements

**Recorded prompt entry:** *"implement 2 3 4 and 5"* *(Added inline symptom entry editing via `PATCH`/`PUT` + formula-safe CSV export, offline Trusted Contacts cache + offline Saved Safe Places bookmarks, Google Maps search fallback for Women-Only Stays, and Light/Dark Night Mode + compacted mobile header.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Implement selected improvements |
| Documented AI output | Inline editing, CSV export, offline contacts and bookmarks, maps fallback, dark mode and compact header. |
| Strengths | Multiple coordinated frontend/backend changes. |
| Areas for improvement / recommended correction | Reference numbered items explicitly to reduce context ambiguity. |
| Verification evidence | Specifications #10; Log 3; Tier C ~20s verification; 23/23 reported |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 11 — Identify changed documentation and diagrams

**Recorded prompt entry:** *"is there any diagram changed or readme or project report so i can push to github at once?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Identify changed documentation and diagrams |
| Documented AI output | Documentation synchronization is recorded; exact response unavailable. |
| Strengths | Encourages consistency before pushing. |
| Areas for improvement / recommended correction | Request an explicit changed-file inventory and diff. |
| Verification evidence | Log 4 (aggregate) |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 12 — Update documentation and create Markdown report

**Recorded prompt entry:** *"can you update this plus create a clean Markdown project-report summary you can copy into your .doc in progress report?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Update documentation and create Markdown report |
| Documented AI output | Updated report and diagrams documented in Log 4. |
| Strengths | Editable Markdown supports handover. |
| Areas for improvement / recommended correction | Specify report structure and verify binary copies separately. |
| Verification evidence | Log 4; Tier D benchmark only |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 13 — Improve professional quality

**Recorded prompt entry:** *"yes please make it professional level"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Improve professional quality |
| Documented AI output | Documentation improvements reported, but individual changes cannot be isolated. |
| Strengths | Requests presentation quality. |
| Areas for improvement / recommended correction | Define formatting and quality criteria instead of subjective wording. |
| Verification evidence | Log 4 (aggregate) |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 14 — Check readiness to push

**Recorded prompt entry:** *"can i push now?"* *(Verified workspace and excluded `dev-dist/` in `.gitignore`.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Check readiness to push |
| Documented AI output | Workspace verified and dev-dist excluded, per Specifications #14. |
| Strengths | Addresses repository hygiene. |
| Areas for improvement / recommended correction | Require git diff, secret scan and explicit push status. |
| Verification evidence | Specifications #14; Log 4 |
| Final assessment | Reported verification; push not established |
| AI prompt execution duration | Not recorded |

#### Prompt 15 — Fix clipped Sign Out button

**Recorded prompt entry:** *"the sign out is going little bit outside cant see it properly"* *(Fixed responsive `Navbar.jsx` sizing across `lg`/`xl`/`2xl` viewports so Sign Out stays inside the header.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Fix clipped Sign Out button |
| Documented AI output | Responsive Navbar sizing adjusted across lg–2xl. |
| Strengths | Specific observable UI defect. |
| Areas for improvement / recommended correction | Provide viewport sizes and automated browser regression test. |
| Verification evidence | Specifications #15; Log 4; Tier A benchmark only |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 16 — Explore app development

**Recorded prompt entry:** *"what about app development?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Explore app development |
| Documented AI output | Exact AI response unavailable. |
| Strengths | Raises mobile/application development scope. |
| Areas for improvement / recommended correction | Specify whether native packaging, PWA or deployment is desired. |
| Verification evidence | Later roadmap in Log 4 |
| Final assessment | Not assessable individually |
| AI prompt execution duration | Not recorded |

#### Prompt 17 — Request development recommendations

**Recorded prompt entry:** *"what do you suggest?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Request development recommendations |
| Documented AI output | Exact recommendations unavailable. |
| Strengths | Supports planning before implementation. |
| Areas for improvement / recommended correction | Ask for options, trade-offs and prioritized next steps. |
| Verification evidence | Prompt 18 indicates roadmap follow-up |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 18 — Document PWA-to-Capacitor roadmap

**Recorded prompt entry:** *"If you'd like, I can add a brief Mobile & Store Deployment Roadmap (PWA → Capacitor) section to your README.md and progress report — do this part"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Document PWA-to-Capacitor roadmap |
| Documented AI output | Roadmap added to README and progress report. |
| Strengths | Clear deliverable and destination files. |
| Areas for improvement / recommended correction | Separate future roadmap from completed native deployment. |
| Verification evidence | Log 4; README/report |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 19 — Restore current README and remove compulsory wording

**Recorded prompt entry:** *"i think i save the old readme file can you update in in this push and re move the compulsory word from readme headings"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Restore current README and remove compulsory wording |
| Documented AI output | README headings and anchors updated (Log 4). |
| Strengths | Specific documentation correction. |
| Areas for improvement / recommended correction | Identify base version and compare diff to avoid lost changes. |
| Verification evidence | Log 4; Tier A benchmark only |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 20 — Create five engineering documentation files

**Recorded prompt entry:** *"Looking at the progress we have made so far on this app, I want you to create the following md files. Specifications (here include all prompts that I have issued to you to develop the app), AI evaluation (here include how long the prompt run, the strengths and areas of improvement), Development logs (how we started from day 1 until fully achieveing a running app), database design, and data pipeline."*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Create five engineering documentation files |
| Documented AI output | Specifications, AI evaluation, logs, database design and pipeline created. |
| Strengths | Names deliverables and required evaluation content. |
| Areas for improvement / recommended correction | Exact prompt timings unavailable; distinguish verification times. |
| Verification evidence | Log 4; five files present; Tier D benchmark only |
| Final assessment | Reported implemented with timing limitation |
| AI prompt execution duration | Not recorded |

#### Prompt 21 — Diagnose and improve assistant latency

**Recorded prompt entry:** *"why my ai assistant response is too slow?"* → *"yes"* *(Benchmarked live latency and optimized `/api/ai/chat/stream` with `gemini-3.5-flash-lite` primary, `ThinkingLevel.LOW` on `gemini-4-hydrogen` fallback, cached Gemini client, concise default system prompt, and instant hiding of the `"Thinking..."` bubble on stream start, cutting total time from ~17.5s to ~4.2s.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Diagnose and improve assistant latency |
| Documented AI output | Model order, low thinking fallback, cached client, concise prompt and streaming UI optimized. |
| Strengths | Targets a measurable performance issue. |
| Areas for improvement / recommended correction | Record sample size, model, input and repeated measurements. |
| Verification evidence | Specifications #21; original section 2.1; total latency ~17.48s to ~4.23s reported |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 22 — Explain AI-powered app development

**Recorded prompt entry:** *"AI-powered App Development — what is this and how it is related to my project?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Explain AI-powered app development |
| Documented AI output | Exact explanatory response unavailable. |
| Strengths | Connects implementation with course concepts. |
| Areas for improvement / recommended correction | Ask for project-specific examples and evidence. |
| Verification evidence | Later documentation in #24 |
| Final assessment | Not assessable individually |
| AI prompt execution duration | Not recorded |

#### Prompt 23 — Decide whether to document AI-powered development

**Recorded prompt entry:** *"do we need to mentation it on our reports or files in github? what do you think"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Decide whether to document AI-powered development |
| Documented AI output | Exact recommendation unavailable. |
| Strengths | Encourages academic transparency. |
| Areas for improvement / recommended correction | Specify relevant files and avoid duplication. |
| Verification evidence | Prompt 24 and Log 4 |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 24 — Update academic transparency across files

**Recorded prompt entry:** *"yes and see where can we have to update on other files or reports"* *(Added AI-Powered App Development & Academic Transparency sections and synchronized dates/milestones across `README.md`, `HerShield_AI_Project_Progress_Report_Updated.md`, `Specifications.md`, and `Development_Logs.md`.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Update academic transparency across files |
| Documented AI output | README, report, specifications and logs synchronized, per #24. |
| Strengths | Cross-document consistency. |
| Areas for improvement / recommended correction | Use a checklist and verify dates and claims. |
| Verification evidence | Specifications #24; Log 4 |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

#### Prompt 25 — Explain enterprise downstream application relevance

**Recorded prompt entry:** *"AI-powered App Development / Mobile and web development / In an enterprise, it would be creating downstream applications. what is this and how it is related to my project?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Explain enterprise downstream application relevance |
| Documented AI output | Exact explanation unavailable. |
| Strengths | Links app to enterprise use cases. |
| Areas for improvement / recommended correction | Distinguish educational prototype from enterprise deployment. |
| Verification evidence | Prompt 27 records follow-up |
| Final assessment | Not assessable individually |
| AI prompt execution duration | Not recorded |

#### Prompt 26 — Identify changes since last push

**Recorded prompt entry:** *"is there something new to mention in our files or report from last push to github?"*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Identify changes since last push |
| Documented AI output | Exact inventory unavailable. |
| Strengths | Encourages incremental documentation review. |
| Areas for improvement / recommended correction | Supply commit range and compare actual changes. |
| Verification evidence | Prompt 27 records follow-up |
| Final assessment | Partially evidenced |
| AI prompt execution duration | Not recorded |

#### Prompt 27 — Apply enterprise framing and synchronize diagrams

**Recorded prompt entry:** *"yes do it and see if anything else we can update"* *(Added explicit enterprise downstream-application framing to `README.md` & `HerShield_AI_Project_Progress_Report_Updated.md`, and synced the updated Gemini model failover order in `HerShield_AI_Phase2_Architecture.svg` and `HerShield_AI_Phase2_System_Architecture.drawio`.)*

| Evaluation criterion | Assessment |
|---|---|
| Objective | Apply enterprise framing and synchronize diagrams |
| Documented AI output | README/report enterprise framing and Gemini failover diagrams updated, per #27. |
| Strengths | Connects academic framing with technical consistency. |
| Areas for improvement / recommended correction | Verify all diagram exports and avoid claiming untested enterprise readiness. |
| Verification evidence | Specifications #27; editable diagram artefacts |
| Final assessment | Reported implemented |
| AI prompt execution duration | Not recorded |

### E. Overall development evaluation

The records show iterative development from a foundation to relational storage, location sharing, accessibility, usability fixes and documentation. The strongest prompts specify concrete changes and target files or existing features (4, 6, 18, 20). Context-dependent prompts (10, 13, 17) are harder to reproduce independently. Advisory prompts should be assessed against their actual replies, not later code alone.

The original project reports 23/23 passing automated tests, clean lint, successful build and HTTP smoke checks. These are aggregate reported outcomes, not a prompt success rate. No numerical prompt adherence score or first-pass success rate can be calculated reliably from the available history.

### F. Monitoring framework for future development prompts

For each new prompt, record the exact instruction, model, start/end timestamps, input/output token counts if exposed, files changed, acceptance criteria, test commands and results, corrections and final approval. Score instruction adherence, correctness, completeness, security and maintainability on a 0–2 scale (0 = fails, 1 = partial, 2 = meets). Mark unavailable evidence N/A rather than assigning zero. Require critical security and functional checks to pass before approval regardless of score.

```mermaid
flowchart TD
 A[Define prompt and acceptance criteria] --> B[Record AI output and changes]
 B --> C[Review diff and run relevant tests]
 C --> D{Acceptance criteria met?}
 D -- No --> E[Record issue and corrective prompt]
 E --> B
 D -- Yes --> F[Record approval and metrics]
```

### G. Development prompt efficiency and token minimization

The recorded history demonstrates targeted follow-ups, reuse of the existing tracker rather than a separate page, and batched documentation updates. These are potential efficiency techniques; actual token savings are not recorded. Short prompts such as #10 may require substantial conversation context, so short wording alone does not establish lower billed token usage.

Recommended controls: include explicit scope and acceptance criteria; provide only relevant files and error excerpts; request minimal diffs for corrections; reuse concise project specifications; avoid regenerating unchanged documents; and measure the complete correction cycle rather than only the initial prompt.

For future comparisons, record total input and output tokens across all turns required to achieve the same accepted task. Total cost = sum of (input tokens × applicable input price + output tokens × applicable output price), with prices expressed per token and adjusted for any provider-specific billing categories. Token reduction (%) = 100 × (baseline tokens − optimized tokens) / baseline tokens, for a positive baseline. Compare equivalent tasks and quality thresholds. No development token counts, costs or savings are claimed here.

### H. Supplementary runtime evaluation and limitations

The original runtime evaluation below records reported latency improvements, which are distinct from AI development execution duration and token savings. The original safety-preset claims should be checked against each actual preset before treating them as verified safety guarantees. Live deployment, historical tool logs and individual AI responses were not independently verified in this review.

---

## Original AI Evaluation (retained)

## 1. Measurement Methodology & Transparency Note

To keep metrics strictly factual:
- **Exact Automated Tooling Timings (Measured in Workspace):** Every compilation, linting, test suite run, and server restart execution time below comes directly from observed command logs (`npm test`, `npm run lint`, Vite build).
- **Interactive Chat-Turn Wall-Clock Timing:** End-to-end human session timers across earlier truncated turns were not persisted in a telemetry log; therefore, **prompt execution duration** is documented using observed build/verification execution benchmarks alongside verified complexity classes per prompt tier (rather than fabricated timestamps).
- **Runtime Gemini API Latency Controls:** Documented directly from `server.js` retry, failover, timeout, and streaming implementation.

---

## 2. Runtime Gemini AI Assistant Evaluation (`/assistant`)

### 2.1 Architecture & Latency Characteristics
- **Primary & Failover Chain:** `gemini-3.5-flash-lite` (low-latency default) → `gemini-4-hydrogen` (`ThinkingLevel.LOW`), triggered automatically on HTTP `429`, `503`, or `404` (`server.js`), reusing a cached `GoogleGenAI` client instance.
- **Measured Stream Latency Improvement:** Prioritizing `gemini-3.5-flash-lite`, applying `ThinkingLevel.LOW` on `gemini-4-hydrogen`, reusing the client, and requesting concise formatting reduced `/api/ai/chat/stream` Time-to-First-Token from **~4.62s** to **~1.84s** and total response time from **~17.48s** to **~4.23s** (>4× faster).
- **Retry & Timeout Strategy:** Exponential backoff (`400ms * 2^attempt`, `maxRetries = 1`) on transient `429` / `503` responses.
- **Streaming Delivery (`POST /api/ai/chat/stream`):** Uses `@google/genai` `sendMessageStream()` over Server-Sent Events (`text/event-stream`), returning incremental `data: {"delta": "..."}` chunks immediately instead of blocking for the complete completion (`POST /api/ai/chat`), while `AiAssistantPage.jsx` hides `"Thinking..."` as soon as streaming starts.
- **Context Guard (`sanitizeHistory`):** Caps history to the last `30` turns (`8,000` chars/turn), strips invalid roles, merges consecutive identical roles, and enforces a leading `user` turn so Gemini multi-turn calls do not error on malformed payloads.
- **Rate Limiting:** `aiRateLimiter` caps requests at `20` requests per `60s` sliding window per client IP (`Retry-After` header returned on `429`).

### 2.2 Runtime Strengths
1. **Consistent Safety & Clinical Boundaries:** `UNIFIED_ASSISTANT_INSTRUCTION` and all 4 topic presets enforce non-diagnostic framing on health topics and explicitly remind users in danger to call local emergency numbers (`112`, `911`, `999`).
2. **8-Language Localized Responses:** `buildLocalizedSystemInstruction` injects explicit language directives (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`), backed by browser Web Speech API dictation (`voiceUtils.js`).
3. **Graceful Degradation:** Handles missing `GEMINI_API_KEY` (`503`), rate limits (`429`), and mid-stream failures cleanly via JSON or SSE error frames without crashing the Express server.

### 2.3 Runtime Areas of Improvement
1. **Server-Side Prompt Grounding Against Live Local Services:** Currently, the AI assistant gives general safety/privacy/clinic-prep guidance rather than querying `/api/nearby-places` dynamically via tool/function calling.
2. **Per-IP vs. Per-Account Quota:** Shared campus or mobile NAT networks share the IP-based `20 req/min` bucket; adding authenticated UID-keyed buckets for signed-in users would reduce noisy-neighbor throttling.
3. **Structured Output Mode for Doctor Prep:** Adding an optional JSON schema export button inside `/assistant` could directly prefill `/health/pcos-tracker` notes or visit checklists.

---

## 3. Prompt-Driven Engineering Evaluation (How Prompts Performed)

### 3.1 Prompt Execution Duration & Verification Benchmarks

| Prompt Scope / Tier | Example Prompts | Observed Verification Time (Build / Lint / Test) | Complexity & Turn Pattern |
|---|---|---|---|
| **Tier A — Targeted UI / Config Fix** | *"the sign out is going little bit outside cant see it properly"*; *"remove compulsory word from readme"* | Lint `~2s` · Tests `0.34s–0.44s` · Vite Build `~13s–15s` | **1 tool turn** (`view_file` → `replace_file_content` → `compile_applet` + `lint_applet` + `npm test`) |
| **Tier B — Focused Feature Addition** | *"adding Menstrual Flow and Focus Mode directly into your existing tracker"*; *"highlight 112/110"* | Lint `~2s` · Tests `~0.42s` · Vite Build `~14s` · Server restart + HTTP smoke `<3s` | **2–4 tool turns** spanning schema (`schema.ts`), validation (`pcosValidation.js`), UI, translations, and tests |
| **Tier C — Multi-Feature Bundle** | *"implement 2 3 4 and 5"* (inline edit + CSV export, offline contacts & saved places, Maps fallback, Dark Mode + compact header) | Full compile + ESLint + `23/23` tests + server restart + curl checks (`~20s` total verification) | **Multi-turn iterative pipeline** across backend routes, utilities, 8-language i18n keys, CSS dark tokens, and unit tests |
| **Tier D — Cross-Artefact Docs & Diagrams** | *"update diagrams + README + project report"*; *"create Specifications, AI evaluation, Dev logs, DB design, Data pipeline"* | XML parser `<1s` · `npm test` `~0.36s` · Lint + Build `~15s` | **Batch file generation** reading source code directly before writing `.md`, `.svg`, and `.drawio` XML |

### 3.2 Key Strengths of the AI Development Process
1. **Grounded Full-Stack Synchronization:** Schema changes in Drizzle (`src/db/schema.ts`), server validation (`lib/pcosValidation.js`), frontend services (`pcosService.js`), 8-language dictionaries (`translations.js`), and unit tests (`tests/app.test.js`) stayed aligned without drift.
2. **Test-Driven Regression Safety:** Automated tests grew alongside features up to **23/23 passing checks**, catching subtle edge cases such as CSV formula injection, `0` vs `null` clinical severity separation, and mixed-hotel filtering in OSM Overpass queries.
3. **Security Hygiene Maintained Throughout:** Zero API secrets or unsafe DOM sinks (`innerHTML`, `eval`) were introduced in client code—enforced continuously by Test #6 (`Security & Data-Leakage Guard`) and ESLint.
4. **Honest Tool-Constraint Handling:** When headless binary conversion tools (`libreoffice`, `python-docx`, `inkscape`) were absent in the container, editable vector/text artefacts (`.svg`, `.drawio`, `.md`) were updated accurately while avoiding unverified edits to binary `.docx`/`.pptx` files.

### 3.3 Areas of Improvement & Recommended Next Steps
1. **Automated Browser E2E Verification:** Unit tests verify pure helpers and security rules (`0.3–0.4s`), and `curl` checks verify HTTP routes, but adding **Playwright** tests would catch CSS layout overflows (such as the `lg` breakpoint **Sign Out** clipping caught manually on 10 Dec) automatically before deployment.
2. **Automated PNG Rendering in CI:** Adding an SVG/Draw.io → PNG rendering step (e.g., via headless Chromium or Inkscape in GitHub Actions) would keep static `.png` diagram exports and `.docx` embeds automatically synchronized with `.svg` and `.drawio` edits.
3. **Structured Prompt Timing Telemetry:** Adding lightweight Git commit timestamps or CI timing logs per milestone enables exact wall-clock cycle-time tracking across future sprints.
4. **OSM Community Coverage Limits:** OpenStreetMap tagging for women-only stays varies widely by region; keeping both curated tag matching and the Google Maps external fallback remains essential until a verified regional directory API is integrated.
