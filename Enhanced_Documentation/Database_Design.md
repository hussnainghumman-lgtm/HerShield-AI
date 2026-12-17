# HerShield AI — Polyglot Database Design

**Project:** HerShield AI — Women's Safety, Health & Empowerment Platform  
**Database Architecture:** Four-Tier Polyglot Persistence (Cloud Firestore + Cloud SQL PostgreSQL + Ephemeral Server RAM + Browser Offline Cache)  
**Date Updated:** 17 December 2026

---

## 1. Architectural Rationale: Why Polyglot Persistence?

HerShield AI separates data domains by **consistency requirements**, **query patterns**, and **location privacy**:

| Tier | Engine | Data Domain | Why Chosen |
|---|---|---|---|
| **Tier 1 — Relational (3NF)** | Google Cloud SQL (PostgreSQL, `europe-west2`) via Drizzle ORM | `users`, `pcos_logs` (Women's Symptom Tracker) | Enforces strict numeric/enum `CHECK` bounds, preserves explicit `0` vs `NULL`, supports indexed date-range analytics & `ON DELETE CASCADE`. |
| **Tier 2 — Document NoSQL** | Firebase Auth + Cloud Firestore (`hershield-ai-80fbc`) | `users/{uid}`, `contacts/{id}`, `checklists/{id}`, `starredChats/{id}` | Hierarchical per-user subcollections map naturally to Firebase UID ownership security rules, atomic `writeBatch` contact updates, and hybrid cloud/offline user lists (`userListStore`). |
| **Tier 3 — Ephemeral RAM** | Node.js `Map` (`lib/liveLocationStore.js`) | `LIVE_LOCATION_ROOM` | Holds active SOS GPS coordinates in volatile memory only (`30m` default TTL, extendable to at most `2h` remaining via `/extend`) so private travel trails never touch disk. |
| **Tier 4 — Client Cache** | `localStorage` + `sessionStorage` + Workbox PWA (`offlineSafetyStorage.js`, `userListStore.js`, `checkInStore.js`, `sosLiveStore.js`, `educationUtils.js`) | `cachedContacts`, `savedPlaces`, `checklists`, `starredChats`, `hershield_checkin`, `hershield_sos_live`, `edu_completed`, `edu_steps`, UI prefs | Guarantees emergency contacts, bookmarked safe shelters, AI checklists/starred chats (`pendingUploads` sync), check-in timers, active tab SOS links, and education badges remain reliable offline. |

---

## 2. Polyglot Entity-Relationship Diagram

```mermaid
erDiagram
    FIREBASE_AUTH ||--|| USER_PROFILE : "uid (Cloud Firestore)"
    USER_PROFILE ||--o{ TRUSTED_CONTACT : "1:N subcollection"
    USER_PROFILE ||--o{ SAVED_CHECKLIST : "1:N subcollection (hybrid)"
    USER_PROFILE ||--o{ STARRED_CHAT : "1:N subcollection (hybrid)"
    FIREBASE_AUTH ||--|| PG_USER : "uid sync (PostgreSQL)"
    PG_USER ||--o{ PCOS_LOG : "1:N (ON DELETE CASCADE)"

    USER_PROFILE {
        string uid PK "Firebase Auth UID"
        string name
        string email
        string safetyStatus "Optional / legacy (Dashboard UI removed)"
        timestamp createdAt
        timestamp lastCheckIn
    }

    TRUSTED_CONTACT {
        string contactId PK
        string userId FK "users/{uid}/contacts"
        string name
        string relationship
        string phoneNote
        string email
        boolean isPrimary "Atomic writeBatch"
        timestamp createdAt
    }

    SAVED_CHECKLIST {
        string checklistId PK "users/{uid}/checklists"
        string title
        json items "text, done, section"
        number createdAt
        number updatedAt "Synced via userListStore"
    }

    STARRED_CHAT {
        string chatId PK "users/{uid}/starredChats"
        string title
        json messages "role, text, followUps, checks"
        number createdAt
        number updatedAt "Synced via userListStore"
    }

    PG_USER {
        serial id PK
        text uid UK "Indexed Firebase UID"
        text email
        timestamp created_at
    }

    PCOS_LOG {
        serial id PK
        integer user_id FK "REFERENCES users(id) ON DELETE CASCADE"
        date log_date "YYYY-MM-DD"
        integer cycle_day "CHECK 1..180, nullable"
        integer pain_level "CHECK 0..10, nullable"
        integer fatigue_level "CHECK 0..10, nullable"
        integer acne_severity "CHECK 0..5, nullable"
        real sleep_hours "CHECK 0..24, nullable"
        text mood "nullable"
        text menstrual_flow "CHECK None|Spotting|Light|Medium|Heavy, nullable"
        text focus_mode "CHECK Cycle|PCOS|Perimenopause|Postpartum, nullable"
        timestamp created_at
    }

    LIVE_LOCATION_ROOM {
        string sessionId PK "9-byte random base64url"
        string hostToken "18-byte timing-safe secret"
        number lat
        number lng
        string label
        boolean active
        number expiresAt "30m TTL, extendable <=2h via /extend"
    }

    BROWSER_OFFLINE_CACHE {
        string key PK "localStorage key"
        json cachedContacts "hershield_cached_contacts_{uid}"
        json savedPlaces "hershield_saved_places_{scope}"
        json checklists "hershield_checklists_{uid|guest} (+pending)"
        json starredChats "hershield_starredChats_{uid|guest} (+pending)"
        json checkInTimer "hershield_checkin_{uid|guest}"
        json sosLiveTab "hershield_sos_live_{uid|guest}"
        json eduProgress "hershield_edu_completed & edu_steps"
        string theme "light | dark"
        string focusMode "Active tracker mode"
    }
```

---

## 3. Cloud SQL PostgreSQL Relational Schema (`src/db/schema.ts`)

### 3.1 Table `public.users`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `serial` | `PRIMARY KEY` | Internal integer surrogate key |
| `uid` | `text` | `NOT NULL`, `UNIQUE` | Maps 1:1 to verified Firebase Auth UID |
| `email` | `text` | `NOT NULL` | Synced user email (`uid@users.hershield.local` fallback) |
| `created_at` | `timestamp` | `DEFAULT now() NOT NULL` | First relational sync timestamp |

### 3.2 Table `public.pcos_logs`
| Column | Type | Constraints / Range | Purpose |
|---|---|---|---|
| `id` | `serial` | `PRIMARY KEY` | Unique symptom entry identifier |
| `user_id` | `integer` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | Owner foreign key |
| `log_date` | `date` | `NOT NULL` (`YYYY-MM-DD`) | Entry calendar date |
| `cycle_day` | `integer` | `NULL` or `1 <= cycle_day <= 180` | Menstrual / tracking cycle day |
| `pain_level` | `integer` | `NULL` or `0 <= pain_level <= 10` | Pelvic/body pain (`0` = logged zero pain; `NULL` = skipped) |
| `fatigue_level` | `integer` | `NULL` or `0 <= fatigue_level <= 10` | Fatigue severity (`0` distinct from `NULL`) |
| `acne_severity` | `integer` | `NULL` or `0 <= acne_severity <= 5` | Hormonal acne score |
| `sleep_hours` | `real` | `NULL` or `0 <= sleep_hours <= 24` | Sleep duration rounded to `0.1` hr |
| `mood` | `text` | `NULL` or validated preset (`Steady`, `Calm`, `Tired`, `Anxious`, `Low`, `Irritable`, `Energized`) | Self-reported mood category |
| `menstrual_flow` | `text` | `NULL` or `IN ('None', 'Spotting', 'Light', 'Medium', 'Heavy')` | Flow intensity for doctor reports |
| `focus_mode` | `text` | `NULL` or `IN ('Cycle', 'PCOS', 'Perimenopause', 'Postpartum')` | Clinical stage context |
| `created_at` | `timestamp` | `DEFAULT now() NOT NULL` | Record creation timestamp |

- **Composite Indexes:** `pcos_logs_user_date_idx` on `(user_id, log_date)` and `pcos_logs_user_mode_date_idx` on `(user_id, focus_mode, log_date)` accelerate user-scoped date-range and mode-filtered queries (`GET /api/pcos-logs?startDate=...&endDate=...&focusMode=...`).

### 3.3 Normalization Proof (1NF → 2NF → 3NF)
- **First Normal Form (1NF):** Every column holds atomic scalar values (no comma-separated arrays or nested JSON inside `pcos_logs`), and each row represents one dated symptom log uniquely identified by `id`.
- **Second Normal Form (2NF):** Every table has a single-column primary key (`id`), so partial dependency on a composite key is impossible; every non-key attribute depends functionally on the whole `id`.
- **Third Normal Form (3NF):** User identity attributes (`uid`, `email`) live solely in `public.users` and are referenced via `user_id`, removing transitive dependencies (`pcos_logs.id -> user_id -> email`) from `pcos_logs`.

---

## 4. Cloud Firestore Schema & Security Isolation

- **`users/{uid}`:** Stores `name`, `email`, `createdAt`, `lastCheckIn`, and optional/legacy `safetyStatus` *(Dashboard Check-In Status UI card removed on 15 Dec 2026)*.
- **`users/{uid}/contacts/{contactId}`:** Stores `name`, `relationship`, `phoneNote` (also parsed by `extractDialablePhone` for one-tap `tel:` dialing and single/all-contact SOS SMS & WhatsApp alerts), `email`, `isPrimary`, `createdAt`.
- **`users/{uid}/checklists/{checklistId}` (`checklistService.js`, `userListStore.js`):** Stores AI-generated actionable checklists (`id`, `title`, `items[{text, done, section}]`, numeric `createdAt`, `updatedAt`, `source`, `origin`). Authenticated users persist to Firestore (cleaned via `sanitizeFirestoreValue()` with `pendingUploads` automatic retry) alongside an offline `localStorage` mirror (`hershield_checklists_{uid}`), while guests stay device-local (`hershield_checklists_guest`).
- **`users/{uid}/starredChats/{chatId}` (`starredChatService.js`, `userListStore.js`):** Stores starred AI conversations (`id`, `title`, `messages` trimmed via `toStoredMessages()` and recursively sanitized for Firestore Security Rules). Attempts synchronization across devices when logged in (retrying pending local entries on subsequent online fetch) and surfaces clear sync warnings if blocked.
- **Transactional Integrity (`contactsService.js`):** Promoting or creating a primary contact runs inside a Firestore `writeBatch`, unsetting `isPrimary: false` on sibling contacts in the same commit.
- **Seed Baseline (`scripts/seedFictionalUsers.js`):** Deterministic generator for `100` fictional users (`hershield-demo-user-001`..`100`) and `200` trusted contacts (`--dry-run`, batch `auth.importUsers`, `--cleanup`).

---

## 5. Security & Access Control Matrix

| Data Store | Authentication Gate | Authorization Enforcement |
|---|---|---|
| **Cloud Firestore** | Firebase client SDK session | Security rules enforce `request.auth.uid == userId` across `contacts`, `checklists`, and `starredChats` |
| **PostgreSQL (`pcos_logs`)** | `Authorization: Bearer <ID Token>` (`requireAuth`) | Verified server-side via `firebase-admin`; every `SELECT`, `INSERT`, `UPDATE`, `DELETE` filters by `WHERE user_id = users.id` |
| **Live Share RAM (`rooms`)** | Public read via unguessable `sessionId`; write via `X-Host-Token` | Verified via constant-time `crypto.timingSafeEqual`; automatic TTL eviction; SOS creator gated to signed-in members |
| **Browser `localStorage` & RAM** | Same-origin browser sandbox | Scoped per `uid` or guest (`cached_contacts`, `checklists`, `starredChats`, `edu_completed`, `edu_steps`); active `ChatContext` cleared on Quick Exit (`/focus-notes`) |

---

## 6. Academic Context and Design Scope

**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** Database Design  
**Version:** 1.2  
**Last updated:** 17 December 2026

HerShield uses polyglot persistence to match each data domain to its access patterns and integrity requirements. The relational schema comprises two tables and 16 columns. The document database supports hierarchical contact management, saved checklists and starred conversations, while volatile memory and browser storage serve short-lived and offline access requirements respectively.

## 7. Keys, Relationships and Cardinality

| Entity | Primary identifier | Other keys | Relationship |
|---|---|---|---|
| `users` (PostgreSQL) | `id` | `uid` (unique, non-null candidate key) | Parent of PCOS logs |
| `pcos_logs` | `id` | `user_id` (foreign key) | Exactly one relational user per log |
| Firebase Auth account | UID | — | Logical identity shared across stores |
| Firestore user profile | Document path `users/{uid}` | — | Parent path for contacts |
| Trusted contact | Document ID within parent collection | Parent UID in path | Zero or more contacts per user path |
| Saved checklist | Document ID within checklists | Parent UID in path | Zero or more per user path |
| Starred chat | Document ID within starredChats | Parent UID in path | Zero or more per user path |
| Live location room | `sessionId` | `hostToken` (authorization secret, not a relational key) | Independent temporary session |
| Browser cache | Storage key | UID or scope suffix where applicable | Local copy of selected data |

A relational user may have zero, one or many symptom logs. Each log must reference exactly one existing relational user. The foreign key prevents orphan records, and deleting the relational parent cascades to its logs. The Firebase UID is not a PostgreSQL foreign key: it provides a logical identity mapping across independent systems.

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

The cross-store links in Section 2 represent intended logical associations rather than enforced one-to-one SQL relationships. A Firebase account may not yet have a PostgreSQL row because relational identity is created on demand. A contact's owner is represented by its Firestore path; `userId` need not be a stored contact attribute. The schema does not impose uniqueness on `(user_id, log_date)`, so multiple entries per day are permitted.

## 8. Integrity and Validation

| Integrity principle | Implementation | Benefit |
|---|---|---|
| Entity integrity | Serial primary keys | Distinguishes individual rows |
| Identity uniqueness | `users.uid` unique and non-null | Prevents duplicate relational identities |
| Referential integrity | Required `pcos_logs.user_id` with cascade | Prevents orphan symptom logs |
| Domain integrity | Seven explicit PostgreSQL CHECK constraints | Rejects out-of-range values and unsupported flow/focus categories |
| Required values | NOT NULL on identity, owner, date and creation timestamps | Ensures essential record fields exist |
| Application validation | `validatePcosLogInput` | Validates submitted health fields, including mood |

The seven database checks cover cycle day (1–180), pain (0–10), fatigue (0–10), acne (0–5), sleep (0–24), menstrual flow and focus mode. Optional fields accept NULL. Mood is validated in the application, not by an explicit SQL CHECK. Zero pain is a meaningful observation; NULL means no observation. Email is required but is not unique. The fallback email is a synthetic identity value, not necessarily a deliverable address.

### 8.1 Normalization and controlled duplication

The relational tables separate user identity from repeated symptom observations. Under the documented functional dependencies, both tables satisfy 3NF. The dependencies `users.id → uid, email, created_at` and `users.uid → id, email, created_at` identify candidate keys; `pcos_logs.id` determines the remaining log attributes. User email is not repeated in each log. See [Database Normalization](DATABASE_NORMALIZATION.md) for the full derivation and anomaly examples.

Firestore profiles and PostgreSQL users intentionally share identity attributes. This is cross-store duplication, not a violation of the relational table's 3NF. Cached contacts are derived copies and may be stale. The application does not implement a distributed transaction across all four storage tiers.

## 9. Authentication, Identity Mapping and CRUD

```mermaid
flowchart TD
    A[Firebase sign-in] --> B[Firebase ID token]
    B --> C[Express requireAuth middleware]
    C --> D{Token valid?}
    D -->|No| E[HTTP 401]
    D -->|Yes| F[Verified UID and email]
    F --> G[Upsert PostgreSQL user by UID]
    G --> H[Resolve internal users.id]
    H --> I[User-scoped PCOS operation]
    I --> J[PostgreSQL via Drizzle ORM]
```

`getOrCreateUser` uses an insert with conflict update on UID, refreshing email when an existing user is found. The authenticated identity determines the owner; a client-supplied owner ID is not used to authorize access.

| Operation | Endpoint | Database behavior |
|---|---|---|
| Create | POST `/api/pcos-logs` | Validate input, resolve owner and insert |
| Read | GET `/api/pcos-logs` | Filter by owner and optional date bounds |
| Update | PATCH or PUT `/api/pcos-logs/:id` | Validate input and match both log ID and owner |
| Delete | DELETE `/api/pcos-logs/:id` | Match both log ID and owner |
| Sample data | POST `/api/pcos-logs/sample` | Insert sample logs when none exist |

Insert operations assign the resolved owner rather than using a WHERE clause. The sample-data existence check and insert are separate operations; concurrent requests could create duplicates. Deleting a PostgreSQL user does not automatically delete Firebase Auth accounts, Firestore documents or browser copies.

## 10. Storage Selection and Trade-offs

| Requirement | Selected store | Trade-off |
|---|---|---|
| Structured health records | PostgreSQL | Strong constraints and joins; requires database connectivity |
| User contacts, checklists and starred conversations | Firestore | Flexible documents and hierarchical reads; no SQL foreign keys |
| Active location sharing | Node.js Map | Short-lived data; lost on restart and not shared across server instances |
| Offline contacts, lists and education progress | localStorage | Fast local reads; stale copies and shared-device privacy concerns |

Firestore `writeBatch` groups primary-contact changes atomically. However, the contact list is read before the batch, so concurrent clients can race; the batch alone does not enforce a global uniqueness constraint. Zero primary contacts are also possible. Firestore authorization requires deployed ownership rules; client-side collection paths alone do not enforce security.

Live rooms default to 30 minutes and clamp initial duration to 5–60 minutes. Host-token-authorized extension adds 30 minutes, capped at 120 minutes remaining from the extension time; repeated extensions may prolong total session lifetime. The store removes expired rooms during cleanup calls; this is not a persistent database TTL policy. A room is readable by possession of its session identifier and writes require the host token. The room store defaults to a maximum of 500 rooms. Browser localStorage is origin-scoped, not a secure per-account vault; UID-based keys are logical separation and do not provide encryption or access control.

## 11. Indexing and Query Performance

The primary keys and unique UID constraint support indexed identity lookups. The explicit composite index `pcos_logs_user_date_idx` on `(user_id, log_date)` matches the application's owner equality and date-range filters. Results are ordered by descending log date and ID. The second composite index `pcos_logs_user_mode_date_idx` on `(user_id, focus_mode, log_date)` supports mode-specific date filtering. Neither index is unique, and neither guarantees that PostgreSQL will choose an index scan for every query.

The database connection uses a shared node-postgres pool with a maximum of 10 connections and a 15-second connection timeout. Drizzle ORM maps JavaScript/TypeScript operations to SQL and centralizes schema definitions. Actual query plans and latency depend on deployed data volume and database configuration.

## 12. Practical SQL Examples

The following illustrative queries use PostgreSQL parameter placeholders (`$1`, `$2`, `$3`) supplied by an authorized server-side caller. They are educational equivalents or analytical extensions, not additional implemented API endpoints.

### 12.1 Retrieve a user's logs within a date range

```sql
SELECT p.id, p.log_date, p.pain_level, p.sleep_hours
FROM pcos_logs AS p
JOIN users AS u ON u.id = p.user_id
WHERE u.uid = $1 AND p.log_date BETWEEN $2::date AND $3::date
ORDER BY p.log_date DESC, p.id DESC;
```

### 12.2 Summarize recorded symptoms without treating missing values as zero

```sql
SELECT COUNT(*) AS total_logs,
       COUNT(pain_level) AS recorded_pain_values,
       AVG(pain_level) AS average_pain,
       AVG(sleep_hours) AS average_sleep
FROM pcos_logs
WHERE user_id = $1;
```

PostgreSQL AVG excludes NULL but includes zero. The current dashboard calculates analytics in JavaScript; this query demonstrates a possible SQL alternative.

### 12.3 Update a log with ownership protection

```sql
UPDATE pcos_logs
SET pain_level = $3
WHERE id = $1 AND user_id = $2
RETURNING id, pain_level;
```

### 12.4 Inspect a query plan

```sql
EXPLAIN SELECT id, log_date
FROM pcos_logs
WHERE user_id = $1 AND log_date >= $2::date
ORDER BY log_date DESC, id DESC;
```

This is a proposed performance inspection, not a measured benchmark.

## 13. Security, Privacy and Future Improvements

| Area | Current design | Recommended improvement |
|---|---|---|
| Health record access | Verified Firebase token and server-side owner filtering | Test cross-account access and consider database row-level security as defense in depth |
| Contact access | User-specific Firestore paths and batch writes | Verify deployed rules and concurrent primary-contact behavior |
| Location privacy | Volatile room store and host-token checks | Review link exposure, logging and expiry behavior |
| Offline data | Scoped contact/place keys and sanitized JSON | Define logout cleanup and shared-device retention policy |
| Cross-store lifecycle | UID-based logical association | Define coordinated account deletion and recovery procedures |
| Database operations | Pool and schema constraints | Verify deployed constraints, backups and restoration procedures |

These recommendations describe future improvements. Health records, contact details and location data require careful handling and restricted access. No compliance certification is implied by the architecture.

## 14. Related Documentation and Implementation References

- [Data Dictionary](DATA_DICTIONARY.md): field definitions, data types and sensitivity.
- [Database Normalization](DATABASE_NORMALIZATION.md): functional dependencies and normal forms.
- [Data Pipeline](Data_Pipeline.md): input, transformation, storage and output workflows.
- `src/db/schema.ts`: relational tables, constraints, index and ORM relationships.
- `src/db/pcosLogs.ts`: identity synchronization and user-scoped CRUD.
- `src/db/index.ts`: PostgreSQL pool and Drizzle configuration.
- `src/middleware/auth.ts`: Firebase token verification middleware.
- `lib/pcosValidation.js`: application-level input validation.
- `frontend/src/services/contactsService.js`: Firestore contacts and batch operations.
- `frontend/src/utils/offlineSafetyStorage.js`: offline contact and saved-place cache.
- `lib/liveLocationStore.js`: volatile location sessions and expiration.
- `server.js`: API routes and integration.

**Documentation scope:** This document explains the database design and application data-access mechanisms defined in HerShield's source code. SQL examples and future improvements are illustrative. Deployment-specific controls and performance measurements require environment-level confirmation.

## 15. Expanded document model and storage lifecycle

```mermaid
flowchart TD
  A[Firebase UID] --> B[Firestore user document]
  A -. logical UID sync .-> C[PostgreSQL user]
  C --> D[PCOS logs]
  B --> E[Contacts subcollection]
  B --> F[Checklists subcollection]
  B --> G[Starred chats subcollection]
  F <--> H[UID-keyed local cache]
  G <--> I[UID-keyed local cache]
  J[Guest] --> K[Guest local lists]
  L[Education progress] --> M[Browser-wide completion and steps]
```

All three Firestore subcollections are logically one-to-many from a user path. Checklist and starred-chat documents embed arrays and numeric createdAt/updatedAt fields; implementation shares `createUserListStore`. Read merging uses record ID and client updatedAt, not a distributed transaction. Local writes happen first; online account writes use setDoc; deletion attempts use deleteDoc. Remote failure or clock skew can leave divergent copies; failed remote deletes can be returned by a later merge. The current implementation recursively removes undefined fields and retries local-only/newer records on a later online signed-in fetch; no separate durable retry queue or deletion tombstones are implemented. Guest lists remain device-local; education keys are not UID-scoped. The original security matrix describes intended Firestore rules; the repository contains no rules file to establish deployed access enforcement for the new subcollections.

The earlier profile-based dashboard check-in card was removed; the current dashboard uses a separate browser-local countdown timer. AuthContext still defines legacy profile status fields. The SOS member restriction is a frontend soft gate; POST /api/live-share itself lacks requireAuth. Host-token authorization on updates, extension and stopping is distinct from session-creation authentication. Quick Exit clears active chat memory; starred records, checklist caches, and other browser state may remain. These distinctions belong to the database security and lifecycle design.

See [Data Dictionary](DATA_DICTIONARY.md) for all new field definitions. Recommended future verification: run emulator rules tests for the three subcollections, test guest/account switches, reconcile failed offline writes/deletes, verify Quick Exit boundaries and enforce member-only room creation on the server if required.

## 16. Design changes and lifecycle — 17 December 2026

### 16.1 Relational refinement

The revised `pcos_logs_focus_mode_v2_check` permits Cycle, PCOS, Perimenopause, Postpartum or NULL. Its companion index `pcos_logs_user_mode_date_idx` supports the optional authenticated `GET /api/pcos-logs?focusMode=PCOS` filter. Existing owner/date queries still use the original index. Both tables, the foreign key and the 3NF relationships remain intact. Migration of old combined-mode rows is reported in the project logs; API normalization alone is not proof of deployed schema migration.

Illustrative mode-specific query, using an owner ID derived from verified identity:

```sql
SELECT id, log_date, pain_level, menstrual_flow
FROM pcos_logs
WHERE user_id = $1 AND focus_mode = $2
  AND log_date BETWEEN $3::date AND $4::date
ORDER BY log_date DESC, id DESC;
```

### 16.2 Storage lifecycle and authorization

| Component | State | Access / lifecycle |
|---|---|---|
| Symptom tracker | Cloud SQL | Firebase token, owner-scoped CRUD, four modes |
| Checklists and starred chats | Firestore + UID/guest-keyed localStorage | Local-first merge, sanitized nested data, retry pending records; rules deployment and conflict/deletion behavior need verification |
| Safety check-in timer | `hershield_checkin` localStorage | Device-wide countdown, signed-in watcher; no server scheduler or automatic dispatch |
| SOS live continuity | `hershield_sos_live` sessionStorage | In-tab session ID, sensitive host token, URL, expiry; watches GPS while the browser is running and permitted |
| Live room | Node Map | Rate-limited public creation; public tracking by link; host token for updates/extension/stop; volatile, latest coordinates only |
| Geolocation fallback | Browser, external IP/geocode providers, short-lived cache | GPS first; approximate IP location or manual query; reverse-geocoded label, not a new persistent database |

```mermaid
flowchart LR
  A[Member browser] --> B[Check-in timer in localStorage]
  B --> C[Warning or overdue SOS prompt]
  C --> D[User opens SOS]
  D --> E[Session creation API]
  E --> F[RAM live room]
  E --> G[sessionStorage host credentials]
  G --> H[SosLiveKeeper]
  H -->|Host-token updates| F
  F -->|SSE snapshot| I[Link recipient]
  G -->|Extend or stop| F
  J[Visitor location page] --> E
```

This is a user-controlled safety workflow, not an emergency dispatch or a guaranteed background tracking service. A missing login or expired share stops the member keeper; closing/suspending the browser may interrupt updates. The public location-share route is not restricted by the member SOS frontend gate. IP location is approximate and involves external providers.

**Verification:** The current 49 unit tests passed locally. Deployed Cloud SQL constraints, Firestore Security Rules, browser behavior and provider availability were not independently verified. These limitations should be retained when presenting the design.
