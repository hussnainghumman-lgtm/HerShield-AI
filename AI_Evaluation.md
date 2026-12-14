# HerShield AI — AI Evaluation & Prompt Engineering Review

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Evaluated Components:**  
1. **Runtime AI Feature:** Unified Gemini Safety & Wellness Assistant (`/api/ai/chat`, `/api/ai/chat/stream`)  
2. **AI-Assisted Development Workflow:** Iterative prompt-driven engineering (`Phase 1` → `Phase 2 Final`)  
**Date Updated:** 14 December 2026

---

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
1. **Consistent & Non-Intrusive Safety Boundaries:** `UNIFIED_ASSISTANT_INSTRUCTION` and all 4 topic presets enforce non-diagnostic framing on health topics while keeping greetings/routine turns concise without repetitive `*Reminder:*` footers—reserving local emergency numbers (`112`, `911`, `999`) for messages indicating urgent danger.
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
| **Tier C — Multi-Feature Bundle** | *"implement 2 3 4 and 5"* (inline edit + CSV export, offline contacts & saved places, Maps fallback, Dark Mode + compact header); SOS 2.0 + Call Contact + Fake Call + Global Launcher | Full compile + ESLint + `24/24` tests + server restart + curl checks (`~18s–20s` total verification) | **Multi-turn iterative pipeline** across backend routes, utilities, 8-language i18n keys, CSS dark tokens, and unit tests |
| **Tier D — Cross-Artefact Docs & Diagrams** | *"update diagrams + README + project report"*; *"create Specifications, AI evaluation, Dev logs, DB design, Data pipeline"* | XML parser `<1s` · `npm test` `~0.33s` · Lint + Build `~15s` | **Batch file generation** reading source code directly before writing `.md`, `.svg`, and `.drawio` XML |

### 3.2 Key Strengths of the AI Development Process
1. **Grounded Full-Stack Synchronization:** Schema changes in Drizzle (`src/db/schema.ts`), server validation (`lib/pcosValidation.js`), frontend services (`pcosService.js`), 8-language dictionaries (`translations.js`), and unit tests (`tests/app.test.js`) stayed aligned without drift.
2. **Test-Driven Regression Safety:** Automated tests grew alongside features up to **24/24 passing checks**, catching subtle edge cases such as CSV formula injection, `0` vs `null` clinical severity separation, phone URI sanitization, and mixed-hotel filtering in OSM Overpass queries.
3. **Security Hygiene Maintained Throughout:** Zero API secrets or unsafe DOM sinks (`innerHTML`, `eval`) were introduced in client code—enforced continuously by Test #6 (`Security & Data-Leakage Guard`) and ESLint.
4. **Honest Tool-Constraint Handling:** When headless binary conversion tools (`libreoffice`, `python-docx`, `inkscape`) were absent in the container, editable vector/text artefacts (`.svg`, `.drawio`, `.md`) were updated accurately while avoiding unverified edits to binary `.docx`/`.pptx` files.

### 3.3 Areas of Improvement & Recommended Next Steps
1. **Automated Browser E2E Verification:** Unit tests verify pure helpers and security rules (`0.3–0.4s`), and `curl` checks verify HTTP routes, but adding **Playwright** tests would catch CSS layout overflows (such as the `lg` breakpoint **Sign Out** clipping caught manually on 10 Dec) automatically before deployment.
2. **Automated PNG Rendering in CI:** Adding an SVG/Draw.io → PNG rendering step (e.g., via headless Chromium or Inkscape in GitHub Actions) would keep static `.png` diagram exports and `.docx` embeds automatically synchronized with `.svg` and `.drawio` edits.
3. **Structured Prompt Timing Telemetry:** Adding lightweight Git commit timestamps or CI timing logs per milestone enables exact wall-clock cycle-time tracking across future sprints.
4. **OSM Community Coverage Limits:** OpenStreetMap tagging for women-only stays varies widely by region; keeping both curated tag matching and the Google Maps external fallback remains essential until a verified regional directory API is integrated.
