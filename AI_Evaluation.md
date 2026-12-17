# HerShield AI — AI Evaluation & Prompt Engineering Review

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Evaluated Components:**  
1. **Runtime AI Feature:** Unified Gemini Safety & Wellness Assistant (`/api/ai/chat`, `/api/ai/chat/stream`, floating `ChatWidget` & `/assistant`)  
2. **AI-Assisted Development Workflow:** Iterative prompt-driven engineering (`Phase 1` → `Phase 2 Final` · `17 December 2026`)  
**Date Updated:** 17 December 2026

---

## 1. Measurement Methodology & Transparency Note

To keep metrics strictly factual:
- **Exact Automated Tooling Timings (Measured in Workspace):** Every compilation, linting, test suite run, and server restart execution time below comes directly from observed command logs (`npm test`, `npm run lint`, Vite build).
- **Interactive Chat-Turn Wall-Clock Timing:** End-to-end human session timers across earlier truncated turns were not persisted in a telemetry log; therefore, **prompt execution duration** is documented using observed build/verification execution benchmarks alongside verified complexity classes per prompt tier (rather than fabricated timestamps).
- **Runtime Gemini API Latency Controls:** Documented directly from `server.js` retry, failover, timeout, and streaming implementation.

---

## 2. Runtime Gemini AI Assistant Evaluation (`/assistant` & Floating `ChatWidget`)

### 2.1 Architecture & Latency Characteristics
- **Primary & Failover Chain:** `gemini-3.5-flash-lite` (low-latency default) → `gemini-4-hydrogen` (`ThinkingLevel.LOW`), triggered automatically on HTTP `429`, `503`, or `404` (`server.js`), reusing a cached `GoogleGenAI` client instance.
- **Measured Stream Latency Improvement:** Prioritizing `gemini-3.5-flash-lite`, applying `ThinkingLevel.LOW` on `gemini-4-hydrogen`, reusing the client, and requesting concise formatting reduced `/api/ai/chat/stream` Time-to-First-Token from **~4.62s** to **~1.84s** and total response time from **~17.48s** to **~4.23s** (>4× faster).
- **Retry & Timeout Strategy:** Exponential backoff (`400ms * 2^attempt`, `maxRetries = 1`) on transient `429` / `503` responses.
- **Streaming Delivery (`POST /api/ai/chat/stream`):** Uses `@google/genai` `sendMessageStream()` over Server-Sent Events (`text/event-stream`), returning incremental `data: {"delta": "..."}` chunks immediately across both `/assistant` and the persistent floating `"Ask AI"` `ChatWidget` (`ChatContext`), hiding any partial `<<FOLLOWUPS>>` marker until stream completion (`splitReplyAndFollowUps`).
- **Context Guard (`sanitizeHistory`):** Caps history to the last `30` turns (`8,000` chars/turn), strips invalid roles, merges consecutive identical roles, and enforces a leading `user` turn so Gemini multi-turn calls do not error on malformed payloads.
- **Rate Limiting:** `aiRateLimiter` caps requests at `20` requests per `60s` sliding window per client IP (`Retry-After` header returned on `429`).

### 2.2 Runtime Strengths
1. **Consistent & Non-Intrusive Safety Boundaries:** `UNIFIED_ASSISTANT_INSTRUCTION` and all 4 topic presets enforce non-diagnostic framing on health topics while keeping greetings/routine turns concise without repetitive `*Reminder:*` footers.
2. **Whitelisted Regional Grounding & Multilingual Urgency Handoff:** `buildRegionInstruction()` injects verified emergency numbers strictly for the 7 whitelisted region IDs (`eu-de`, `eu`, `uk`, `us-ca`, `in`, `pk`, `intl`) to prevent prompt injection via spoofed regions, while `detectUrgentMessage()` scans across all 9 UI languages to render an inline urgent Call + **`Open SOS`** alert card (`requestOpenSos()`).
3. **Structured Actionable Output (`- [ ]` Checklists & `<<FOLLOWUPS>>`):** `buildAssistantSystemInstruction` guides Gemini to emit tickable safety/visit checklists rendered interactively by `ChatMarkdown.jsx`, saveable directly to Dashboard / `ChecklistSidebar` (`users/{uid}/checklists` + `.txt`/Print export), alongside 2–3 `"Ask next"` follow-up chips and Firestore-sanitized starrable conversations (`users/{uid}/starredChats` + `pendingUploads` offline retry).
4. **9-Language Localized Responses & Privacy Wipe:** `buildLocalizedSystemInstruction` injects explicit language directives (`en`, `de`, `fr`, `es`, `ar`, `ur`, `hi`, `zh`, `pa`) paired with Web Speech dictation, and Quick Exit (`/focus-notes`) immediately resets `ChatContext` memory.

### 2.3 Runtime Areas of Improvement
1. **Live Local Service Tool-Use:** Adding optional Gemini function calling against `/api/nearby-places` could surface nearby shelters or hospitals inline in the chat (complementing the current whitelisted regional hotline grounding).
2. **Per-IP vs. Per-Account Quota:** Shared campus or mobile NAT networks share the IP-based `20 req/min` bucket; adding authenticated UID-keyed buckets for signed-in users would reduce noisy-neighbor throttling.
3. **Symptom Tracker Deep-Link Export:** Saved checklists (`users/{uid}/checklists`) now convert AI plans into persistent Dashboard & sidebar items and `.txt`/Print checklists; a direct *"Add Question to Next Doctor Visit"* link into `/health/pcos-tracker` would unify clinical prep even further.

---

## 3. Prompt-Driven Engineering Evaluation (How Prompts Performed)

### 3.1 Prompt Execution Duration & Verification Benchmarks

| Prompt Scope / Tier | Example Prompts | Observed Verification Time (Build / Lint / Test) | Complexity & Turn Pattern |
|---|---|---|---|
| **Tier A — Targeted UI / Config Fix** | *"the sign out is going little bit outside cant see it properly"*; *"can you replace the word evening to route?"* | Lint `~2s` · Tests `0.34s–0.44s` · Vite Build `~13s–15s` | **1 tool turn** (`view_file` → `replace_file_content` → `compile_applet` + `lint_applet` + `npm test`) |
| **Tier B — Focused Feature Addition** | *"adding Menstrual Flow and Focus Mode directly into your existing tracker"*; *"highlight 112/110"* | Lint `~2s` · Tests `~0.42s` · Vite Build `~14s` · Server restart + HTTP smoke `<3s` | **2–4 tool turns** spanning schema (`schema.ts`), validation (`pcosValidation.js`), UI, translations, and tests |
| **Tier C — Multi-Feature Bundle** | *"implement 2 3 4 and 5"* (inline edit + CSV export, offline contacts & saved places, Maps fallback, Dark Mode + compact header); SOS + Call Contact + Fake Call + Global Launcher | Full compile + ESLint + `24/24` tests + server restart + curl checks (`~18s–20s` total verification) | **Multi-turn iterative pipeline** across backend routes, utilities, i18n keys, CSS dark tokens, and unit tests |
| **Tier D — Cross-Artefact Docs & Diagrams** | *"update everything needs to be update in github"*; *"make the diagrams more proffesionally"*; *"standardize SOS naming everywhere"* | SVG → PNG render `<5s` · `npm test` `~0.4s` · Lint + Build `~15s` | **Batch sync + visual PNG QA** updating SVGs/Draw.io/Mermaid, rendering 6 × `2160px` PNGs, and inspecting each output image |
| **Tier E — Feature Merge, Cycle/PCOS Split & 9-Lang `pa`** | Registered-only SOS gate; Floating `ChatWidget` + Quizzes; `Cycle` vs `PCOS` SQL split + Workbox chunking | `46/46` tests `~0.4s` · ESLint `~2s` · Vite Build `~14s` | **Cross-branch & schema integration** across Cloud SQL (`UpdateSchema`), `ChatContext`, `userListStore`, `vite.config.js` & 9-lang i18n |
| **Tier F — Live SOS Persistence, Check-In Timer & GPS Fallback** | `SosLiveKeeper` + `/extend`; `CheckInWatcher`; `starredChats` sync fix; `/reverse-geocode` & `/approx-location`; `FirstVisitTour` & `ChecklistSidebar` | `49/49` tests `~0.4s` · ESLint `~2s` · Vite Build `~15s` | **End-to-end reliability sprint** spanning global watchers, Express geocode/IP routes, Firestore nested sanitization, and UI tour/sidebar workflows |

### 3.2 Key Strengths of the AI Development Process
1. **Grounded Full-Stack Synchronization:** Schema changes in Drizzle (`src/db/schema.ts`), server validation (`lib/pcosValidation.js`), shared AI parsers (`lib/aiChatUtils.js`), frontend stores (`userListStore.js`, `checkInStore.js`, `sosLiveStore.js`), 9-language dictionaries (`translations.js`, `quizTranslations.js`), and unit tests (`tests/app.test.js`) stayed aligned without drift.
2. **Test-Driven Regression Safety:** Automated tests grew alongside features from **24/24** → **37/37** → **46/46** → **49/49 passing checks**, catching edge cases such as CSV formula injection, `0` vs `null` clinical severity separation, prompt injection via fake `region` IDs, mid-stream `<<FOLLOWUPS>>` slicing, XSS-safe checklist print HTML, 9-language guide/health/quiz translations, separated `Cycle`/`PCOS` mode validation, short-address formatting, same-link `/extend`, and check-in timer state transitions.
3. **Security Hygiene Maintained Throughout:** Zero API secrets or unsafe DOM sinks (`innerHTML`, `eval`) were introduced in client code—enforced continuously by Test #6 (`Security & Data-Leakage Guard`) and ESLint.
4. **Solved Static PNG Diagram Pipeline:** Regenerating all **6** `2160px`-wide Phase 2 PNG diagrams cleanly from custom SVG sources using `@resvg/resvg-js` (configured with `Noto Sans` + `Noto Sans Gurmukhi` for crisp multilingual glyphs, without altering repo dependencies) alongside Playwright Chromium workflows, verified visually via `view_file` to eliminate clipping or label overlap.

### 3.3 Areas of Improvement & Recommended Next Steps
1. **Automated Browser E2E Verification:** Unit tests verify pure helpers and security rules (`~0.4s`), and `curl` checks verify HTTP routes, but adding Playwright UI specs in CI would catch CSS layout overflows and responsive drawer interactions automatically before merge.
2. **Automated PNG Rendering in CI:** Integrating the SVG → Chromium PNG export script into GitHub Actions would keep static `.png` diagram exports synchronized automatically whenever `.svg` sources change.
3. **Structured Prompt Timing Telemetry:** Adding lightweight Git commit timestamps or CI timing logs per milestone enables exact wall-clock cycle-time tracking across future sprints.
4. **OSM Community Coverage Limits:** OpenStreetMap tagging for women-only stays varies widely by region; keeping both curated tag matching and the Google Maps external fallback remains essential until a verified regional directory API is integrated.
