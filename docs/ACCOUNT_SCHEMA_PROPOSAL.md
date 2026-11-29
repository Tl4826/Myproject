# Account metadata schema extension (Task 3a)

Existing four-table schema was verified on 26 Nov; this additive migration has now been applied to the team's Neon database (main, database nutrivn) on 28 Nov 2026 after disposable PostgreSQL CI passed. No real records have been migrated. It stores minimal profile preferences, scheduling metadata and saved report date ranges/counts. Existing device-only health/profile values are deliberately not uploaded. Any expansion or sync requires separate privacy review, authenticated ownership checks and explicit opt-in; no raw photos or credentials.

```mermaid
erDiagram
    SOCIAL_USERS ||--o| EMAIL_CREDENTIALS : authenticates
    SOCIAL_USERS ||--o{ SOCIAL_SESSIONS : has
    SOCIAL_USERS ||--o{ USER_DIARY_ENTRIES : owns
    SOCIAL_USERS ||--o| USER_PROFILES : has
    SOCIAL_USERS ||--o{ USER_PLANS : owns
    SOCIAL_USERS ||--o{ USER_SAVED_REPORTS : owns
    USER_PROFILES {
      uuid user_id PK,FK
      text display_name
      text locale
      text timezone
      timestamptz updated_at
    }
    USER_PLANS {
      uuid id PK
      uuid user_id FK
      text title
      date start_on
      date end_on
      timestamptz created_at
    }
    USER_SAVED_REPORTS {
      uuid id PK
      uuid user_id FK
      date period_start
      date period_end
      integer days_recorded
      timestamptz created_at
    }
```

CI applies the [metadata migration](../database/migrations/002_account_metadata.sql) twice in disposable PostgreSQL and checks uniqueness, foreign keys, report bounds and cascading deletion with synthetic records. RLS is enabled without public policies. App queries still need authenticated ownership checks. The 28 November Neon catalog check confirmed seven public tables, RLS on all three new tables and 14 constraints across those tables. The root MySQL prototype has been removed from the current source tree. User profiles, plans and saved reports still need API and UI integration for account synchronization. [PostgreSQL CI](https://github.com/Tl4826/Myproject/actions/runs/46050197751).

On 29 November, an empty Neon PostgreSQL 17 QA database was initialized from [the base schema](../database/schema.sql) and the metadata migration. Its catalog listed seven public tables. The migration was applied a second time and the [SQL assertions](../database/migrations/test_002.sql) passed with synthetic rows. The same transaction cleaned up the test accounts and confirmed that zero remained.
