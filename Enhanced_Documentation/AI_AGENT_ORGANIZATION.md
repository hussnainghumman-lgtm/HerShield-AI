# HerShield AI — AI-Assisted Development and Agent Organization

**Project:** HerShield AI — Women's Safety, Health and Empowerment Platform  
**Module:** IT505 – Fundamentals of Database Technologies  
**Development tools:** Google AI Studio (Gemini) and Claude Code  
**Document:** AI Agent Organization and Development Methodology  
**Date:** 17 December 2026

---

## 1. Introduction

HerShield AI was developed through a human-directed, AI-assisted software engineering approach. The team used **Google AI Studio** and **Claude Code** to assist with building and improving a full-stack application that combines women's safety, education, health information, symptom tracking and AI-powered guidance.

Instead of treating artificial intelligence as a single general-purpose code generator, the development work was divided into smaller tasks with clear objectives. These covered requirements analysis, interface development, backend development, database design, integration, testing, security review and documentation. AI-generated suggestions and code were evaluated against the project's requirements before being incorporated into the application.

This approach enabled the team to work iteratively: develop a feature, inspect the output, identify weaknesses, request corrections, test the revised implementation and synchronize project documentation.

## 2. AI Technologies Used

| AI tool | Primary development role | Contribution to the workflow |
|---|---|---|
| **Google AI Studio (Gemini)** | Interactive application development and prototyping | Interpret feature requirements, explore solutions, generate and refine application components, and support iterative development through prompts. |
| **Claude Code** | Repository-oriented coding assistance | Support codebase analysis, targeted code changes, debugging, integration, technical review, test preparation and documentation improvements. |
| **Gemini API within HerShield** | Runtime AI feature for application users | Generate safety and wellness guidance, support multilingual conversations, and return streamed responses, follow-up suggestions and actionable checklists. |

The first two tools were used for **developing the application**. The third is a service **used by the application after development**. This distinction is important: Claude Code is not a second chatbot available to HerShield users, and the repository does not establish that Google AI Studio orchestrates the Claude Code agent at runtime.

The team identified Google AI Studio and Claude Code as the development tools. The repository records development prompts, features and verification results, but does not attribute every individual edit to a specific AI tool or record a complete agent execution history. The complementary roles described above and the responsibility model below explain the organization of the work; they do not assert undocumented individual tool assignments.

## 3. Organization of AI Agents

The AI-assisted workflow can be organized into **functional agent roles**. Each role has a defined objective, relevant project context and a specific expected output. Google AI Studio and Claude Code can support more than one role; these roles describe how development responsibilities were structured, rather than representing eight separately deployed autonomous AI systems.

| Functional agent role | Main responsibility | HerShield example | Expected deliverable |
|---|---|---|---|
| Planning and requirements | Break down user needs and determine implementation priorities | Distinguish visitor functionality from registered-member features | Specifications and acceptance criteria |
| Frontend development | Develop accessible interfaces and reusable components | Home page, dashboard, SOS interface, educational lessons and symptom forms | React components and consistent navigation |
| Backend development | Implement application logic and API endpoints | Authenticated symptom CRUD, live location sessions and SSE | Express routes and supporting services |
| Database design | Structure, validate and protect persistent data | PostgreSQL schema, Firestore document paths, relationships and indexing | Schema, queries, data validation and migration plan |
| AI integration | Design the application assistant and its interaction rules | Gemini streaming, regional guidance, checklists and follow-up suggestions | Assistant instructions, API integration and response handling |
| Security and privacy review | Identify access-control, sensitive-data and safety risks | Token verification, owner filtering, host-token authorization and CSV sanitization | Reviewed controls and identified limitations |
| Testing and integration | Verify features and detect regressions after changes | Test validation, live sharing, localization, sync and education helpers | Test results, bug reports and corrective tasks |
| Documentation | Maintain consistent academic and engineering records | Specifications, AI evaluation, diagrams, normalization and data pipeline | Updated Markdown files and architecture diagrams |

### 3.1 Human coordination

The development team remained responsible for setting requirements, selecting proposed solutions, reviewing results, coordinating group contributions and approving changes. Neither AI tool was treated as an authority that could independently approve a production deployment.

An AI agent could suggest implementation options, but the team decided which option met HerShield's objectives. For example, the prompt history records selecting the member SOS soft gate and later choosing to separate Cycle and PCOS within the existing symptom-tracking table rather than introducing unnecessary tables.

### 3.2 Organization diagram

```mermaid
flowchart TD
    H["Human project team<br/>Requirements, decisions and approval"]
    S["Shared context<br/>Specifications, repository and development logs"]
    G["Google AI Studio<br/>Interactive development and feature refinement"]
    C["Claude Code<br/>Repository-focused coding assistance"]
    P["Planning and requirements"]
    F["Frontend and accessibility"]
    B["Backend and integrations"]
    D["Database and data pipelines"]
    A["AI assistant integration"]
    Q["Testing, security and review"]
    M["Documentation and diagrams"]
    R["GitHub repository<br/>Integrated application and evidence"]
    H --> S
    S --> G
    S --> C
    G --> P
    G --> F
    G --> A
    C --> B
    C --> D
    C --> Q
    C --> M
    P --> Q
    F --> Q
    B --> Q
    D --> Q
    A --> Q
    Q -->|"Issues: corrective tasks"| S
    Q -->|"Accepted changes"| H
    H -->|"Approved integration"| R
    M --> R
    R -->|"Updated shared context"| S
```

*Figure 1. Functional coordination model. The illustrated tool-to-role links show a practical division of responsibilities; individual prompt-to-agent assignments and automated agent-to-agent messaging were not recorded. Coordination was understood as human-managed task handoff through shared project artefacts.*

## 4. How the AI Agents Were Coordinated

### 4.1 Shared project context

A common set of project artefacts provided the basis for coordinating the work:

- **Specifications.md:** requirements and chronological development prompt history.
- **Development_Logs.md:** implementation milestones, feature changes and reported verification.
- **GitHub repository:** shared application source, configuration, test files and diagrams.
- **AI_Evaluation.md:** assessment of AI-assisted development, strengths, weaknesses and corrective actions.
- **Database and pipeline documentation:** descriptions of the data model, storage decisions, constraints and data flows.

Rather than re-explaining the entire application with every request, the work was organized around the relevant existing feature, source files and desired outcome. This reduced the risk of contradictory designs and unnecessary changes, although actual token savings were not recorded.

### 4.2 Task decomposition and handoffs

The development process followed an iterative pattern:

1. **Define the requirement:** Decide what users need and what must change.
2. **Assign the task:** Use the AI tool suited to the problem, giving it the relevant application context and expected output.
3. **Propose and implement:** Generate or refine the relevant code and explain the design.
4. **Review dependencies:** Check related frontend, backend, database and security behaviour.
5. **Verify:** Run appropriate tests, review errors and request corrective changes if necessary.
6. **Integrate:** Merge accepted changes into the shared project through the team's GitHub workflow.
7. **Document:** Update the specifications, development logs, diagrams and technical documentation.

```mermaid
flowchart LR
    A["Human requirement"] --> B["Scoped AI task"]
    B --> C["Implementation or proposal"]
    C --> D["Review and test"]
    D --> E{"Acceptance criteria met?"}
    E -->|"No"| F["Corrective prompt"]
    F --> B
    E -->|"Yes"| G["Human approval"]
    G --> H["Repository integration"]
    H --> I["Documentation update"]
```

*Figure 2. Human-in-the-loop AI-assisted development cycle. A successful tool response alone does not establish that a feature is correct.*

### 4.3 Group collaboration and version control

GitHub served as the point of integration for the group project. The documented teammate merge (development entry 40) incorporated the floating AI assistant, interactive checklists, saved conversations and education quizzes into HerShield. Changes needed to remain compatible with shared authentication, data storage and UI conventions.

Timothy's documentation contribution is organized separately in `Enhanced_Documentation/` on the `Timothy` branch to preserve the original project documentation. The shared repository and documented design provide context for AI review; they are not evidence of an automated multi-agent orchestration framework.

## 5. Examples from the Development Process

| Development task | Coordinated responsibilities | Recorded outcome |
|---|---|---|
| Establish the initial application (entries 1–3) | Requirements, frontend, backend, database and assistant integration | Core React/Express application, Firebase, Cloud SQL, live maps and multilingual assistance. Early prompts are reconstructed from project artefacts. |
| Improve assistant response speed (entry 21) | AI integration, backend and verification | Optimized model selection, streaming and concise instructions; latency improvement was reported in the project logs. |
| Integrate teammate features (entry 40) | Integration, frontend, AI integration, data storage and testing | Shared assistant state, saved lists and interactive education quizzes; a 37-test milestone was reported. |
| Separate Cycle and PCOS (entry 43) | Requirements, database, backend, frontend and testing | Four tracker modes, revised CHECK constraint, additional owner/mode/date index, updated validation and filtering. The team selected the shared-table design. |
| Resolve location failures and improve safety (entries 45–46) | Frontend, backend, testing and privacy review | Check-in timer, live-session continuity, reverse geocoding and approximate-location fallback. The timer offers an SOS action; it does not automatically contact emergency services. |
| Synchronize GitHub documentation (entries 44 and 48) | Documentation, diagrams and verification | Updated Markdown files and the Phase 2 architecture, ERD, UML and data flow diagrams. |

These examples show why responsibilities often overlap. A database modification, for instance, requires more than a schema update: its API validation, user interface, queries, tests and documentation must remain consistent.

### 5.1 Worked example: Cycle and PCOS separation

The user requested that Cycle and PCOS be treated as separate tracking modes and that the database be updated accordingly.

- **Requirements:** Preserve one symptom tracker while supporting four distinct modes.
- **Database:** Refine the `focus_mode` domain and add `pcos_logs_user_mode_date_idx` without duplicating user records.
- **Backend:** Validate new categories, normalize legacy input and filter records by the verified owner and selected mode.
- **Frontend:** Update the mode selector, form ordering, history and reports.
- **Verification:** Review regression tests, data constraints and mode filtering.
- **Documentation:** Update the ERD, data dictionary, normalization analysis, pipeline and README.

The recorded outcome is consistent with the final source code. The live Cloud SQL migration was reported in the development logs, not independently verified during the documentation review.

## 6. Prompt Management and AI Evaluation

Prompts were issued iteratively, sometimes requesting recommendations before selecting a specific option. When an initial implementation was incomplete, a corrective prompt narrowed the scope or clarified the desired feature. For example, the GPS request identified an observed failure; the subsequent change added an approximate-location fallback and manual search rather than assuming GPS was always available.

A good task prompt should include:

| Component | Purpose |
|---|---|
| Objective | Explain the user problem and intended result. |
| Context | Identify the relevant feature, existing architecture and files. |
| Constraints | Preserve security, compatibility, schema integrity and unrelated functionality. |
| Deliverables | Specify the required code, tests, diagrams or documentation. |
| Acceptance criteria | Explain how correct behaviour will be verified. |

### Illustrative prompt structure

> Separate Cycle and PCOS in the existing symptom tracker. Keep the two-table relational design, preserve user ownership and distinguish zero from missing data. Update the schema, API validation, frontend filters and affected tests. Explain any migration requirements and synchronize the database documentation.

This is an illustrative, structured version of the recorded development objective, not a verbatim transcript of an additional prompt.

### Evaluation criteria

| Criterion | Assessment question |
|---|---|
| Instruction adherence | Did the output address the stated requirement? |
| Functional correctness | Does the implemented feature behave as expected? |
| Integration | Does it remain compatible with existing components and data structures? |
| Security and privacy | Are authentication, ownership and sensitive-data boundaries maintained? |
| Efficiency | Were changes scoped appropriately and unnecessary regeneration avoided? |
| Maintainability | Are the implementation and documentation clear enough for future development? |

The companion AI evaluation covers **48 numbered development entries**, including two integration events (entries 40 and 45). Exact historical agent runtimes, token consumption and per-tool success rates are not available. Automated test duration should not be confused with the time taken by an AI agent to generate a response.

## 7. AI Inside HerShield: Runtime Architecture

The HerShield AI Assistant is separate from the AI-assisted development workflow. Users interact with the assistant through the full assistant page or the floating Ask AI widget. The frontend sends requests to the Express backend, which communicates with Gemini through the server-side API and streams the response to the user.

```mermaid
flowchart LR
    U["Visitor or member"] --> UI["Assistant page or Ask AI widget"]
    UI --> E["Express API<br/>Context validation and instructions"]
    E --> G["Gemini API<br/>Primary model and fallback"]
    G -->|"Streamed response"| E
    E -->|"SSE response"| UI
    UI -->|"Optional explicit save"| S["Local list / Firestore<br/>Signed-in account"]
```

The current implementation includes a primary and fallback model, history sanitization, regional guidance, request-rate controls and streamed output. Checklists and follow-up suggestions are formatted for the interface. Explicitly saved data follows the application's local-first list storage design. Credentials are kept on the backend, not exposed to the client.

The assistant provides informational guidance, **not diagnosis, treatment or automatic emergency dispatch**. It is not a system of independent runtime agents autonomously controlling the SOS, database or external emergency services.

## 8. Verification and Quality Assurance

The project records an expanding test suite across development milestones:

| Milestone | Tests passed | Evidence |
|---|---:|---|
| 11 December 2026 | 23/23 | Development Log 4 |
| 14 December 2026 | 24/24 | Development Log 5 |
| 16 December 2026 | 37/37 | Development Log 6 |
| 16 December 2026 | 46/46 | Development Log 7 |
| 17 December 2026 | 49/49 | Development Log 8 and local verification of the supplied repository |

The 17 December snapshot's included test suite was independently executed during the documentation review: **49 passed, zero failed and zero skipped**. This demonstrates that the included automated checks passed, not that every possible user scenario or AI-generated response was tested. The repository's GitHub Actions workflow specifies dependency installation, unit tests, ESLint and production build checks on main-branch pushes and pull requests; the live CI run, deployed database and external API services were not independently verified in that review.

Human review remains essential, especially for health and safety content, location privacy, data access, translation accuracy and the limits of AI-generated advice.

## 9. Advantages and Limitations of the Approach

| Advantages | Limitations and controls |
|---|---|
| Smaller, focused tasks improve clarity. | Poorly scoped prompts can yield incompatible or unnecessary changes; specify acceptance criteria. |
| Complementary AI tools support different development activities. | Outputs can conflict; use shared source and human review before integration. |
| Iterative corrections support faster refinement. | Speed does not establish correctness; inspect diffs and test behaviour. |
| Documentation and source can evolve together. | AI-generated diagrams and explanations may become outdated; compare with the current implementation. |
| Specialist responsibilities promote consistent engineering review. | Roles alone do not prove automated multi-agent coordination; retain task and handoff evidence. |

Future improvements include retaining a task register with agent/tool used, exact prompt, proposed changes, affected files, test evidence, measured runtime and tokens when available, and human approval. This would allow more rigorous comparison of the two AI tools without inventing retrospective performance measurements.

## 10. Conclusion

HerShield demonstrates AI-assisted application development through a combination of Google AI Studio, Claude Code, shared project context and human-directed iterative engineering. Functional responsibilities across planning, frontend, backend, databases, AI integration, testing, security and documentation explain how complex work can be coordinated into a coherent full-stack application.

The main achievement of this approach is not simply generating code but converting requirements into integrated, reviewable and testable features. The team remains accountable for the final application, its database integrity, its privacy and safety boundaries, and the accuracy of its academic documentation.

## 11. Supporting Project Documentation

- [Specifications and prompt history](../Specifications.md)
- [Development logs](../Development_Logs.md)
- [Enhanced AI evaluation](AI_Evaluation.md)
- [Enhanced database design](Database_Design.md)
- [Enhanced data dictionary](DATA_DICTIONARY.md)
- [Enhanced database normalization](DATABASE_NORMALIZATION.md)
- [Enhanced data pipeline](Data_Pipeline.md)
- [Enhanced README](README.md)
- GitHub Actions workflow: `../.github/workflows/ci.yml`
- Automated regression tests: `../tests/app.test.js`
