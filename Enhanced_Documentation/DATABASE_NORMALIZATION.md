# HerShield AI — Database Normalization

**Project:** HerShield AI  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** Database Normalization  
**Version:** 1.2  
**Date:** 17 December 2026  

## 1. Purpose

Database normalization organizes relational data to reduce unnecessary repetition and prevent inconsistencies during insertion, updating and deletion. This document supplements [Database_Design.md](Database_Design.md) and [DATA_DICTIONARY.md](DATA_DICTIONARY.md). It explains the normalization of HerShield's PostgreSQL schema and distinguishes relational normalization from its other storage models.

The intermediate tables below are fictional teaching examples, not historical implementations or production records.

## 2. Current relational database

HerShield uses PostgreSQL through Google Cloud SQL and Drizzle ORM. The schema in `src/db/schema.ts` defines two tables with 16 columns in total.

| Table | Columns | Primary key | Other key constraints | Purpose |
|---|---:|---|---|---|
| `users` | 4 | `id` | `uid` UNIQUE NOT NULL | Relational user identity |
| `pcos_logs` | 12 | `id` | `user_id` NOT NULL, FK to `users.id` | Dated symptom observations |

## 3. Functional dependencies and keys

A functional dependency X → Y means that a given value of X determines exactly one value of Y within a relation.

| Relation | Determinant | Dependent attributes |
|---|---|---|
| `users` | `id` | `uid`, `email`, `created_at` |
| `users` | `uid` | `id`, `email`, `created_at` |
| `pcos_logs` | `id` | `user_id`, `log_date`, `cycle_day`, `pain_level`, `fatigue_level`, `acne_severity`, `sleep_hours`, `mood`, `menstrual_flow`, `focus_mode`, `created_at` |

The candidate keys of `users` are `id` and `uid`; the declared primary key is `id`. The candidate key of `pcos_logs` is `id`, based on the implemented constraints. Email is not declared unique. Neither `user_id` nor `(user_id, log_date)` uniquely identifies a log. Multiple logs on the same date are permitted.

## 4. Unnormalized Form (UNF)

Consider a hypothetical structure that stores a user and a repeating group of symptom records in a single row.

| User ID | Firebase UID | Email | Symptom records (repeating group) |
|---|---|---|---|
| 1 | demo-user-001 | demo@example.test | (101, 2026-12-10, pain 3, mood Calm); (102, 2026-12-11, pain 0, mood Tired) |

The symptom records contain multiple values and cannot be treated as individual scalar observations in a conventional relational table. Searching, validating or updating one observation becomes more difficult. This is a hypothetical starting point, not the implemented schema.

## 5. First Normal Form (1NF)

1NF requires atomic values and no repeating groups. Flattening the example produces one row per observation. For teaching purposes, assume a composite key `(user_id, log_id)` where log IDs are globally unique, as in the actual application.

| user_id | log_id | uid | email | log_date | pain_level | mood |
|---|---|---|---|---|---:|---|
| 1 | 101 | demo-user-001 | demo@example.test | 2026-12-10 | 3 | Calm |
| 1 | 102 | demo-user-001 | demo@example.test | 2026-12-11 | 0 | Tired |

Each cell contains a single value. However, identity details are repeated. Since `log_id` alone is unique, the displayed composite identifier is a superkey rather than a minimal candidate key. The actual candidate key is `log_id`.

## 6. Second Normal Form (2NF)

2NF requires 1NF and no partial dependency of a non-prime attribute on a proper subset of any candidate key. The flattened example already satisfies 2NF because its candidate key is the single attribute `log_id`. It would be incorrect to claim a 2NF violation solely because the non-minimal composite superkey contains `user_id`.

For comparison, if a different hypothetical system used per-user log numbers that were only unique within each user, `(user_id, log_number)` would be a genuine composite candidate key. In that design, `user_id → uid, email` would be a partial dependency, and separating user identity would remove it. HerShield does not use this alternative identifier design.

The implemented tables have only single-attribute candidate keys, so partial dependencies do not arise.

## 7. Third Normal Form (3NF)

3NF requires that for every nontrivial functional dependency X → A, X is a superkey or A is a prime attribute (part of a candidate key). In the flattened example, `log_id → user_id → email` creates a transitive dependency: email describes the user, not the observation. The same issue applies to Firebase UID.

The implemented design separates user identity from symptom observations:

**users (illustrative subset)**

| id | uid | email | created_at |
|---|---|---|---|
| 1 | demo-user-001 | demo@example.test | 2026-12-10 09:00:00 |

**pcos_logs (illustrative subset)**

| id | user_id | log_date | pain_level | mood |
|---|---|---|---:|---|
| 101 | 1 | 2026-12-10 | 3 | Calm |
| 102 | 1 | 2026-12-11 | 0 | Tired |

User identity is stored once in PostgreSQL and referenced by `user_id`. Each symptom attribute describes its observation. Based on the declared constraints and documented business dependencies, both relations satisfy 3NF. No additional dependencies between symptom attributes are established by the source code.

## 8. Normalization assessment

| Table | 1NF | 2NF | 3NF | Reason |
|---|---|---|---|---|
| `users` | Yes | Yes | Yes | Atomic fields; single-column candidate keys; no documented non-key determinant |
| `pcos_logs` | Yes | Yes | Yes | Atomic fields; single-column candidate key; user identity separated |

Under the stated dependencies both tables also satisfy BCNF, because every nontrivial determinant is a candidate key or superkey. This is a schema-level assessment, not proof about undisclosed business rules or live data.

## 9. Entity relationships

```mermaid
erDiagram
    USERS ||--o{ PCOS_LOGS : owns
    USERS {
        serial id PK
        text uid UK
        text email
        timestamp created_at
    }
    PCOS_LOGS {
        serial id PK
        integer user_id FK
        date log_date
        integer cycle_day
        integer pain_level
        integer fatigue_level
        integer acne_severity
        real sleep_hours
        text mood
        text menstrual_flow
        text focus_mode
        timestamp created_at
    }
```

A relational user can have zero or many symptom logs. Each log must reference exactly one existing relational user. The foreign key supports a lossless join of existing logs with their user identity; user records without logs remain independently representable. The stated identity and observation dependencies are preserved in their respective tables.

## 10. Prevention of data anomalies

| Anomaly | Hypothetical flattened design | HerShield normalized design |
|---|---|---|
| Insertion | User identity may require an observation row | A relational user can exist without a log |
| Update | Changing email requires updating every observation | Update the single relational user record |
| Deletion | Removing the last observation may remove identity information | Deleting a log does not delete the user |

Deleting a PostgreSQL user intentionally cascades to associated logs. This is a referential action, not an accidental deletion anomaly. It does not automatically delete Firebase or browser data.

## 11. Integrity and validation

The schema declares two primary keys, one unique UID constraint, one foreign key and seven CHECK constraints. These controls complement normalization but are not themselves normal forms.

| Field | Database constraint |
|---|---|
| `cycle_day` | NULL or 1–180 |
| `pain_level` | NULL or 0–10 |
| `fatigue_level` | NULL or 0–10 |
| `acne_severity` | NULL or 0–5 |
| `sleep_hours` | NULL or 0–24 |
| `menstrual_flow` | NULL or None, Spotting, Light, Medium, Heavy |
| `focus_mode` | NULL or Cycle, PCOS, Perimenopause, Postpartum |

Mood presets are validated in the application, not by an explicit SQL CHECK. Zero is a valid recorded value for several symptom fields and must not be confused with NULL (not recorded).

## 12. Querying normalized data

Illustrative parameterized SQL for retrieving observations with user identity:

```sql
SELECT u.uid, p.id, p.log_date, p.pain_level, p.mood
FROM users AS u
JOIN pcos_logs AS p ON p.user_id = u.id
WHERE u.uid = $1
ORDER BY p.log_date DESC, p.id DESC;
```

The parameter must come from a verified identity in an authorized server-side context. This is a teaching query, not a claim that the application executes this exact SQL. The implemented `src/db/pcosLogs.ts` resolves the user by Firebase UID and filters observations by internal user ID. The composite index `pcos_logs_user_date_idx` supports user-scoped date-range queries. The additional `pcos_logs_user_mode_date_idx` supports owner, mode and date filtering. Neither enforces uniqueness or changes the normal form.

## 13. Polyglot persistence and controlled duplication

| Storage | Design approach | Reason and trade-off |
|---|---|---|
| PostgreSQL | Relational 3NF | Integrity and structured symptom queries |
| Firestore | User documents, contacts, checklists and starred chats | Ownership-oriented access; no relational foreign keys |
| Server RAM | Temporary live location rooms | Short-lived location sharing; data is volatile |
| Browser localStorage and sessionStorage | Cached contacts, saved places, saved lists, education progress, safety timer and temporary SOS continuity | Offline access; copies can become stale |

Relational normal forms are not directly imposed on document stores, in-memory maps or browser caches. Firebase UID links identity across storage tiers. Email exists in both the Firestore profile and PostgreSQL identity record; this is cross-store duplication, not a violation of the normal form of either SQL table. The relational user is synchronized through an upsert by UID when PCOS data is accessed. Cross-store synchronization is not equivalent to a distributed transaction. Cached contacts may also duplicate Firestore data to support offline use.

## 14. Benefits and limitations

Normalization reduces repeated relational identity data, simplifies updates and protects relationships. Joining tables may add query work, mitigated where appropriate by indexes. Normalization does not by itself ensure confidentiality, correct authorization, cross-store consistency or valid clinical interpretations. Health data must remain protected independently of its relational design.

## 15. Verification and conclusion

The implemented PostgreSQL schema is consistent with 3NF under the documented dependencies. The normalization stages in this document explain the design academically; they do not represent actual development migrations. The 16 December update retains the same relational tables, constraints and functional dependencies. The new document collections do not change the relational normal-form assessment.

### Source references

- [`src/db/schema.ts`](../src/db/schema.ts) — implemented relational schema, constraints and relationships.
- [`src/db/pcosLogs.ts`](../src/db/pcosLogs.ts) — identity synchronization and user-scoped queries.
- [`lib/pcosValidation.js`](../lib/pcosValidation.js) — application-level symptom validation.
- [`Database_Design.md`](Database_Design.md) — existing architecture and normalization explanation.
- [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) — companion field definitions.

## 16. Normalization of the expanded polyglot model (16 December)

The new Firestore collections `users/{uid}/checklists/{id}` and `users/{uid}/starredChats/{id}` are document-oriented designs with embedded ordered arrays of checklist items and messages respectively. Each document is retrieved and updated as a whole. Repeated child values are intentional for this access pattern; SQL 1NF is not a requirement for Firestore documents.

| Structure | Design decision | Consequence |
|---|---|---|
| Checklist items | Embedded text, done and section fields | Convenient whole-document reads and edits |
| Starred messages | Embedded bounded conversation array | Convenient reopening, with document-size trade-off |
| Local copies | Duplicate saved lists per UID or guest | Offline reads; conflict and deletion reconciliation needed |
| Education | Browser-wide ID list and step map | Device progress without new SQL relations |

If these structures were moved to PostgreSQL in a future redesign, a normalized model might separate CHECKLIST and CHECKLIST_ITEM, CHAT and CHAT_MESSAGE, plus LESSON_PROGRESS (user_id, module_id). These are conceptual alternatives, not existing SQL tables. The current schema still contains only `users` and `pcos_logs`, with 3NF under the stated dependencies. Firebase paths and browser cache keys enforce no SQL referential constraints; authorization and lifecycle management remain separate design concerns.

Sources: `frontend/src/services/userListStore.js`, `frontend/src/context/ChatContext.jsx`, `frontend/src/utils/chatUtils.js`, `frontend/src/hooks/useEducationProgress.js`.

## 17. Normalization review of the 17 December release

The Cycle/PCOS separation is a **domain refinement**, not a decomposition into additional tables. The current schema still contains two relations, 16 attributes, two primary keys, one unique UID constraint, one foreign key and seven CHECK constraints. The revised focus-mode constraint allows four distinct values (and NULL). The migration reported in the development log maps the old combined category to Cycle; new data can explicitly select PCOS. Legacy API input is also normalized to Cycle.

| Normal form | Review after the update |
|---|---|
| 1NF | Each symptom log still has one atomic mode value and scalar observations; four modes are permitted choices, not a repeating group. |
| 2NF | Each log has a single-column primary key, so no partial dependency on a composite primary key is introduced. |
| 3NF | Mode remains dependent on the log identifier; it does not determine the user's identity or another stored non-key attribute. User identity remains separate. |

The non-unique `pcos_logs_user_mode_date_idx` on `(user_id, focus_mode, log_date)` complements the prior owner/date index for mode-based queries. A mode and date are not declared a candidate key; multiple observations can occur on the same day. No additional SQL table is justified merely by splitting an allowed category. A lookup table could be considered if modes later gain independently managed attributes.

The checklist origin category is document metadata, while timer state and live-share continuity are transient browser structures. The local-first list retry algorithm deliberately mirrors user documents for availability: recursively sanitized records are merged by ID and client timestamp and local-only/newer records retried. This is controlled duplication, not a relational normal-form violation, and still has risks from clock skew and missing deletion tombstones. Identity remains UID-linked across stores rather than enforced by a cross-database foreign key. Timer data and live-session credentials require separate cleanup and access controls.

**Verification:** Schema and API source inspected; 49/49 included tests passed locally. The live Cloud SQL migration was reported upstream, not independently executed or inspected. The 3NF assessment assumes the documented functional dependencies and does not establish deployment compliance.
