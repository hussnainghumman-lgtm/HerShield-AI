# HerShield AI — Data Dictionary

**Project:** HerShield AI  
**Module:** IT505 – Fundamentals of Database Technologies  
**Document:** Data Dictionary  
**Version:** 1.2  
**Date:** 17 December 2026  

## 1. Purpose

This document supplements [Database_Design.md](Database_Design.md) without replacing it. It defines the fields, types, identifiers, constraints, origins and uses of data across HerShield's four storage tiers. Examples are fictional and are not production records.

## 2. Storage inventory

| Tier | Technology | Structures | Persistence |
|---|---|---|---|
| 1 | Google Cloud SQL PostgreSQL via Drizzle ORM | `users`, `pcos_logs` | Persistent |
| 2 | Firebase Authentication and Cloud Firestore | User profiles, trusted contacts, saved checklists and starred chats | Persistent |
| 3 | Node.js Map | Live location rooms | Volatile |
| 4 | Browser localStorage + sessionStorage | Cached contacts, saved places, checklists, starred chats, preferences, progress, check-in and SOS continuity | Local device |

## 3. Dictionary conventions

PK = primary key; FK = foreign key; UK = unique key; NN = NOT NULL. A nullable SQL field can contain NULL. Firestore fields may be absent; client-side requirements are not equivalent to database-enforced constraints. JavaScript numbers are distinct from SQL integer and real types.

## 4. PostgreSQL: `users`

Stores the relational identity associated with a verified Firebase account. Source: `src/db/schema.ts`, `src/db/pcosLogs.ts`.

| Column | SQL type | Constraints/default | Meaning | Example |
|---|---|---|---|---|
| `id` | serial | PK, generated | Internal user identifier | 1 |
| `uid` | text | NN, UK | Firebase account identifier | demo-user-001 |
| `email` | text | NN | Synced email; fallback is `{uid}@users.hershield.local` | demo@example.test |
| `created_at` | timestamp | NN, now() | First relational record creation | 2026-12-11 09:00:00 |

The application inserts or updates the relational user by `uid` when PCOS data is accessed. Email is updated on conflict; the creation timestamp is not reset. Registration in Firebase does not itself guarantee a PostgreSQL row exists immediately.

## 5. PostgreSQL: `pcos_logs`

Stores dated, self-reported symptom records. Source: `src/db/schema.ts`, `lib/pcosValidation.js`.

| Column | SQL type | Constraints/default | Meaning | Example |
|---|---|---|---|---|
| `id` | serial | PK, generated | Symptom log identifier | 101 |
| `user_id` | integer | NN, FK → users.id, ON DELETE CASCADE | Record owner | 1 |
| `log_date` | date | NN | Calendar date of observation | 2026-12-11 |
| `cycle_day` | integer | NULL or 1–180 | Cycle day | 14 |
| `pain_level` | integer | NULL or 0–10 | Pain severity | 0 |
| `fatigue_level` | integer | NULL or 0–10 | Fatigue severity | 4 |
| `acne_severity` | integer | NULL or 0–5 | Acne severity | 2 |
| `sleep_hours` | real | NULL or 0–24 | Hours slept | 7.5 |
| `mood` | text | Nullable; API preset validation | Reported mood | Calm |
| `menstrual_flow` | text | NULL or allowed flow category | Menstrual flow | Light |
| `focus_mode` | text | NULL or allowed mode | Tracker context | Cycle |
| `created_at` | timestamp | NN, now() | Database insertion time | 2026-12-11 09:15:00 |

**Inventory:** 2 relational tables, 16 columns, 2 primary keys, 1 foreign key, 1 explicit unique constraint on UID, 7 explicit CHECK constraints and 2 explicitly declared composite indexes (`pcos_logs_user_date_idx` on `user_id, log_date` and `pcos_logs_user_mode_date_idx` on `user_id, focus_mode, log_date`). Primary and unique constraints also create supporting indexes in PostgreSQL.

## 6. Relationships and integrity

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

A relational user may own zero or many logs. Each log belongs to exactly one existing relational user. Deleting that user in PostgreSQL cascades to their logs; this does not establish automatic deletion of Firebase records. The schema does not declare `(user_id, log_date)` unique, so multiple logs per day are possible.

## 7. Validation and API mapping

| API field | SQL column | Application validation |
|---|---|---|
| logDate | log_date | Valid calendar date in YYYY-MM-DD format |
| cycleDay | cycle_day | Optional integer 1–180 |
| painLevel | pain_level | Optional integer 0–10 |
| fatigueLevel | fatigue_level | Optional integer 0–10 |
| acneSeverity | acne_severity | Optional integer 0–5 |
| sleepHours | sleep_hours | Optional finite number 0–24; rounded to one decimal |
| mood | mood | Steady, Calm, Tired, Anxious, Low, Irritable, Energized |
| menstrualFlow | menstrual_flow | None, Spotting, Light, Medium, Heavy |
| focusMode | focus_mode | Cycle, PCOS, Perimenopause, Postpartum; legacy input Cycle & PCOS maps to Cycle |

Blank optional values become NULL. The API validates mood, but PostgreSQL does not declare a mood CHECK constraint. The API obtains ownership from the verified account rather than trusting a client-supplied user ID. A recorded zero is meaningful; NULL indicates missing information. For example, averaging pain scores of 0, 6 and NULL yields 3, not 2. These are self-reported metrics, not diagnostic conclusions.

## 8. Firebase Authentication

The application uses Firebase-managed account identities. The UID links authentication to Firestore document paths and the PostgreSQL `users.uid` field. Email and display name are used by the client. Passwords are supplied to Firebase Authentication, not stored in the application's PostgreSQL tables or Firestore profile schema. ID tokens are used for authenticated backend requests. Internal Firebase credential storage is outside this dictionary's scope.

## 9. Firestore: `users/{uid}`

Source: `frontend/src/context/AuthContext.jsx`.

| Field | Type | Presence / origin | Meaning | Example |
|---|---|---|---|---|
| uid | Document ID (string) | Firebase UID; path, not a stored field required by registration | Profile identity | demo-user-001 |
| name | string | Registration | Display name | Demo User |
| email | string | Registration | Account email | demo@example.test |
| safetyStatus | string | Initially Safe; legacy profile status field (distinct from the current browser timer) | Reported safety status | Safe |
| createdAt | Firestore timestamp | Server timestamp at registration | Profile creation | 2026-12-11T09:00:00Z |
| lastCheckIn | Firestore timestamp | Added/updated on safety status change | Latest check-in | 2026-12-11T10:00:00Z |

The existing design describes Safe and Needs Check-In as status categories. The update function itself does not enforce an enum. Missing or unreadable status falls back to Safe in the client; this is a display fallback, not proof of actual safety.

## 10. Firestore: `users/{uid}/contacts/{contactId}`

Source: `frontend/src/services/contactsService.js`, `frontend/src/pages/EmergencyContactsPage.jsx`.

| Field | Type | Presence / validation | Meaning | Example |
|---|---|---|---|---|
| contactId | Document ID (string) | Generated document ID | Contact identifier within parent collection | demo-contact-01 |
| uid | Parent path component | Owner scope; not a required stored FK | Parent account | demo-user-001 |
| name | string | Nonblank in UI | Contact name | Demo Contact |
| relationship | string | Nonblank in UI | Relationship to user | Friend |
| phoneNote | string | Optional UI field | Phone/contact note; parsed for call and messaging links | Example phone note |
| email | string | Optional UI field | Contact email | contact@example.test |
| isPrimary | boolean | UI default false | Primary contact indicator | true |
| createdAt | Firestore timestamp | Client Date on creation | Contact creation time | 2026-12-11T09:10:00Z |

The client uses batched writes to update primary status across contacts. This is an application-level invariant, not a demonstrated database uniqueness constraint; concurrent updates and cached reads require separate verification. The `id` property returned by the service is derived from the document ID. The parent path expresses ownership rather than a SQL foreign key.

## 11. Temporary live location room

Source: `lib/liveLocationStore.js`. Rooms are held in a Node.js Map, not a persistent database.

| Field | JavaScript type | Rule / meaning |
|---|---|---|
| sessionId | string | Random 9-byte base64url identifier; Map key |
| hostToken | string | Random 18-byte base64url secret; authorizes host changes |
| lat | number | Latest latitude |
| lng | number | Latest longitude |
| label | string | Trimmed to 80 characters; default Safety Live Check-In |
| active | boolean | Initially true; false when stopped |
| createdAt | number | Creation time in Unix epoch milliseconds |
| updatedAt | number | Latest update in Unix epoch milliseconds |
| expiresAt | number | Expiration time in Unix epoch milliseconds |
| listeners | Set of callbacks | Internal subscribers, not serialized to public snapshots |

The default initial duration is 30 minutes, clamped to 5–60 minutes. The host can extend an active room by 30 minutes, with remaining expiry capped at 120 minutes from the extension time; the session ID remains unchanged. Expired rooms are purged when store operations invoke cleanup; stopping a room marks it inactive and clears listeners, rather than immediately deleting it. Public snapshots omit the host token and listeners. Only the latest coordinates are held in the room. A server restart loses room state. Anyone possessing a valid session identifier may access the public snapshot; it should be treated as sensitive.

## 12. Browser cache: trusted contacts

Key: `hershield_cached_contacts_{uid}`. Source: `frontend/src/utils/offlineSafetyStorage.js`.

| Field | Type | Meaning |
|---|---|---|
| updatedAt | ISO timestamp string | Cache refresh time; null in empty fallback |
| contacts | array of objects | Cached contact list |
| contacts[].id | string | Firestore contact identifier |
| contacts[].name | string | Contact name |
| contacts[].relationship | string | Relationship |
| contacts[].phoneNote | string | Phone/contact note |
| contacts[].email | string | Email |
| contacts[].isPrimary | boolean | Primary status |

The sanitizer converts missing text values to empty strings and primary status to boolean. Cache reads support offline access; cached data may be stale. Contact creation timestamps are not included in the sanitized cache.

## 13. Browser cache: saved places

Key: `hershield_saved_places_{scope}`; array of place objects. Source: `frontend/src/utils/offlineSafetyStorage.js`.

| Field | Type | Meaning |
|---|---|---|
| id | string | Place identifier; generated fallback from name and coordinates |
| name | string | Place name; default Saved Location |
| type | string | Place category; default other |
| stayScope | string (optional) | Stay classification |
| lat | number | Latitude |
| lng | number | Longitude |
| phone | string | Contact number |
| website | string | Website |
| address | string | Address |
| savedAt | ISO timestamp string | Save timestamp |

The read path filters entries whose coordinates are not finite numbers. This is not equivalent to validating geographical accuracy.

## 14. Browser preferences and progress

| localStorage key | Stored type | Purpose |
|---|---|---|
| hershield_region_id | string | Selected region; automatically suggested from timezone/locale until explicitly selected |
| hershield_ui_lang | string | UI language |
| hershield_theme | string | UI theme |
| hershield_tracker_focus_mode | string | Selected tracker mode |
| hershield_saved_resources | JSON array of IDs | Saved safety resources |
| hershield_edu_completed | JSON array of IDs | Completed educational content |
| hershield_edu_steps | JSON object mapping module IDs to step indices | Furthest lesson step reached |
| hershield_ai_tour | string (done) | Assistant tour completion flag |

These preference keys are not UID-scoped in their names. Browser storage is not a substitute for server-side authorization or encrypted storage.

## 15. Input, transformation and output inventory

| Input | Transformation | Output / destination |
|---|---|---|
| Registration details | Firebase account creation and profile write | Firebase identity and Firestore profile |
| Verified UID and email | Relational upsert | PostgreSQL user row |
| Symptom form | Date/range/category validation and nullable conversion | PCOS log, charts and CSV export |
| Trusted contact form | Client checks and batched writes | Firestore contact and offline cache |
| Live coordinates | Session creation/update and expiration handling | Public live snapshot |
| Saved place | Sanitization and JSON serialization | Browser saved-place cache |

## 16. Data sensitivity and quality controls

| Domain | Sensitivity | Control or limitation |
|---|---|---|
| Account identity | Personal | Firebase authentication and backend token verification |
| PCOS records | Sensitive health data | Owner-scoped queries and schema validation |
| Trusted contacts | Personal third-party data | Parent-path scoping; deployed Firestore rules need verification |
| Live coordinates | Sensitive location data | Volatile room storage, host token, expiry; public link must be protected |
| Offline caches | Personal device data | Same-origin storage and contact UID scoping; no demonstrated encryption |

Recommended verification (not completed tests): check deployed Firestore rules, account deletion across stores, concurrent primary-contact changes, cache removal on shared devices, live-room expiry and database migration status. Do not interpret these recommendations as implemented features or proof of regulatory compliance.

## 17. Source traceability and limitations

- `Database_Design.md` — original architecture and documented schema.
- `src/db/schema.ts` — SQL field definitions, relationships, index and checks.
- `src/db/pcosLogs.ts` — identity synchronization and owner-scoped operations.
- `lib/pcosValidation.js` — API validation and output formatting.
- `frontend/src/context/AuthContext.jsx` — account/profile fields.
- `frontend/src/services/contactsService.js` and `frontend/src/pages/EmergencyContactsPage.jsx` — contact fields and updates.
- `lib/liveLocationStore.js` — temporary room structure and lifecycle.
- `frontend/src/utils/offlineSafetyStorage.js` — cache fields and sanitization.
- `frontend/src/context/RegionContext.jsx` and relevant tracker, education and safety resource pages — preference keys.

**Documentation scope:** Application-managed data structures, their meaning and constraints; provider-internal storage and deployment-specific retention are outside this schema.

## 18. Firestore: saved checklists

Path: `users/{uid}/checklists/{checklistId}`. Source: `frontend/src/components/assistant/AssistantChatPanel.jsx`, `frontend/src/services/checklistService.js`, `frontend/src/services/userListStore.js`.

| Field | Type | Meaning / validation | Fictional example |
|---|---|---|---|
| id | string | Generated checklist ID, also used as document ID | checklist-demo |
| title | string | Derived from question; editable | Travel checklist |
| items | array of maps | Ordered checklist items; initial extraction limited to 40 | See below |
| items[].text | string | Actionable item text | Pack a charger |
| items[].done | boolean | Completion tick | false |
| items[].section | string | Optional group label represented as an empty string when absent | Preparation |
| source | string (optional) | Originating guide or assistant source identifier; res- and health- prefixes support grouping | res-demo |
| origin | string (optional) | Checklist category (safety, health, assistant); inferred from source for legacy records | safety |
| createdAt | number | Client Unix epoch milliseconds at creation | 1797379200000 |
| updatedAt | number | Client Unix epoch milliseconds at last edit | 1797379200000 |

At least two extracted items are required by the assistant's save action. Items can be edited, reordered, added, removed and ticked later. Progress is derived from completed item count divided by total, rounded to a whole percentage; empty checklist gives 0%. Exports use plain text and escaped printable HTML.

## 19. Firestore: starred AI conversations

Path: `users/{uid}/starredChats/{chatId}`. Source: `ChatContext.jsx`, `starredChatService.js`, `chatUtils.js`.

| Field | Type | Meaning |
|---|---|---|
| id | string | Conversation ID, stored as document ID and field |
| title | string | First question-derived title or existing title |
| messages | array of maps | Last 60 nonempty user/assistant turns |
| messages[].id | string | Client message identifier |
| messages[].role | string | user or assistant; transient alert messages excluded |
| messages[].text | string | Text truncated to 6,000 characters for storage |
| messages[].followUps | array of strings (optional) | Up to three suggestions |
| messages[].checks | map (optional) | Item index to Boolean tick state |
| createdAt | number | Client epoch milliseconds |
| updatedAt | number | Client epoch milliseconds |

Active conversation messages share React state across the assistant page and widget. Only starred conversations use this saved-chat pathway. Quick Exit resets active state and aborts the stream; it does not delete saved chat or checklist documents.

## 20. Hybrid browser copies and education data

| Storage key | Data structure | Scope |
|---|---|---|
| hershield_checklists_{uid or guest} | Array of checklist objects (Section 18) | UID-keyed or guest device |
| hershield_starredChats_{uid or guest} | Array of saved-chat objects (Section 19) | UID-keyed or guest device |
| hershield_edu_steps | Map of module ID to zero-based furthest step | Browser-wide |
| hershield_edu_completed | Array of completed module IDs | Browser-wide |
| hershield_ai_tour | done flag | Browser-wide |

The hybrid list service writes local data first and attempts a Firestore write when signed in and online. Reads merge records by ID, choosing the remote record on equal or greater updatedAt. Nested undefined fields are removed before remote writes. On a subsequent signed-in online fetch, local-only or locally newer records are identified as pending uploads and retried. This is not a separate durable outbox or deletion tombstone; failed remote deletions can reappear and eventual synchronization is not guaranteed. Guest lists are not automatically migrated on sign-in. Education quiz definitions are static JS data: module ID, question, options (string array), answer (zero-based correct option index) and explanation. The chosen option is transient UI state; completion IDs and furthest-step indices are saved, not an individual answer history.

## 21. Additional data inputs and outputs

| Input | Processing | Destination / output |
|---|---|---|
| Region ID and chat history | Whitelisted region instructions, history normalization | Gemini request |
| Streaming AI reply | Separate visible reply and follow-ups, extract checklist items, detect urgent text client-side | Shared chat state, optional saved documents |
| Contact phoneNote/email | Parse dialable phone and construct URI | User-initiated call/SMS/email/share |
| Quiz response | Compare selected option with configured answer | Feedback and browser completion |
| Checklist changes or starred conversation | Serialize nested objects, local-first save | localStorage and optional Firestore |

Saved checklist and chat text can contain highly sensitive personal information; use explicit saving, minimize retention and protect account access. Education progress is device-scoped, not account-scoped. The two relational tables and their columns remain unchanged; the focus-mode CHECK and additional composite index are updated.

Additional sources: `frontend/src/context/ChatContext.jsx`, `frontend/src/services/userListStore.js`, `frontend/src/utils/chatUtils.js`, `frontend/src/utils/checklistExport.js`, `frontend/src/hooks/useEducationProgress.js`, `frontend/src/data/educationQuizzes.js`, `frontend/src/utils/educationUtils.js`, `frontend/src/utils/phoneUtils.js`, `lib/aiChatUtils.js`.

## 22. Release extension — 17 December 2026

### 22.1 Tracker modes and indexing

The same `pcos_logs.focus_mode` column now permits **Cycle**, **PCOS**, **Perimenopause**, **Postpartum** or NULL. The updated SQL check is `pcos_logs_focus_mode_v2_check`. The API normalizes legacy input "Cycle & PCOS" to "Cycle"; project logs report the same migration of existing Cloud SQL rows, which requires deployed-database verification. The GET endpoint accepts an optional `focusMode` query, applying it with owner and date filters for supported values; invalid values are ignored. Neither composite index is unique. The focus mode selects a tracking context, not a medical diagnosis; no separate endometriosis mode is introduced.

### 22.2 Additional browser storage

| Storage and key | Field/type | Meaning and lifecycle |
|---|---|---|
| localStorage: `hershield_checkin` | `endsAt`: epoch milliseconds; `missed`, `warned`: boolean | Safety check-in deadline and status; device-scoped, not UID-keyed; cleared on acknowledgement |
| sessionStorage: `hershield_sos_live` | `sessionId`, `hostToken`, `url`: strings; `endsAt`: epoch milliseconds | Active SOS share continuity within a browser tab; host token is sensitive |
| localStorage: `hershield_region_chosen` | string "1" | User explicitly selected a region |
| localStorage: `hershield_fakecall_tried` | string "1" | Local fake-call guidance state |

The timer is distinct from Firestore profile `lastCheckIn` and `safetyStatus`. A signed-in, running browser checks it periodically and may show a one-minute warning (notifications require permission) and overdue SOS prompt. It does not automatically send an SOS or call anyone. Live GPS continuity relies on an open eligible browser, geolocation permission and network connectivity. Neither browser storage mechanism is an encrypted server-side vault; Quick Exit is not a general storage wipe.

### 22.3 External API inputs and outputs

| Data | Input / format | Output / processing |
|---|---|---|
| Reverse geocode | Latitude and longitude numbers; language | Short street/city label; cached by rounded coordinates and language |
| Approximate location | Requester IP as observed by backend | Approximate city/coordinates from IP providers; not a precise GPS fix |
| Live extension | Session identifier and secret host token | New expiry and SSE snapshot, same public tracking link |
| List sync | Local and remote IDs, numeric `updatedAt`, nested list fields | Merged list and retried local-newer records; explicit sync status |
| Region/language | Device timezone/locale or explicit selection | Seven region presets and nine UI languages (including Punjabi `pa`, LTR, `pa-IN` speech) |

Sources: `src/db/schema.ts`, `src/db/pcosLogs.ts`, `lib/pcosValidation.js`, `lib/liveLocationStore.js`, `lib/nearbyPlacesUtils.js`, `server.js`, `checkInStore.js`, `sosLiveStore.js`, `CheckInWatcher.jsx`, `SosLiveKeeper.jsx`, `userListStore.js`, `checklistOriginUtil.js`. The included 49-test suite passed in a local Node 24 run; live schema migration and provider behavior were not independently tested.
