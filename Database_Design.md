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
| **Tier 3 — Ephemeral RAM** | Node.js `Map` (`lib/liveLocationStore.js`) | `LIVE_LOCATION_ROOM` | Holds active SOS GPS coordinates in volatile memory only (`30m` default TTL, extendable up to `2h` via `/extend`) so private travel trails never touch disk. |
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
- **`users/{uid}/starredChats/{chatId}` (`starredChatService.js`, `userListStore.js`):** Stores starred AI conversations (`id`, `title`, `messages` trimmed via `toStoredMessages()` and recursively sanitized for Firestore Security Rules). Syncs across devices when logged in (retrying pending local entries on sign-in) and surfaces clear sync warnings if blocked.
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
