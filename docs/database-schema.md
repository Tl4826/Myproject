# NutriVN — Database schema (Neon PostgreSQL)

**Database:** `nutrivn` · **Branch:** `main` · **Schema:** `public`  
**Schema verified:** 26/11/2026 by reading Neon metadata (no user records queried).

ERD contributed by Tuấn Anh and expanded in [PR #82](https://github.com/Tl4826/Myproject/pull/82) to show profiles and plans. The [complete seven-table ERD](ACCOUNT_SCHEMA_PROPOSAL.md) also shows saved reports. This document supplements the diagram with column types, nullability, defaults and constraints from the live database.

![NutriVN database ERD](./NutriVN_ERD_v2.png)

## 1. Tables and attributes

### social_users
Stores user identities for email, Google and Facebook authentication.

| Column | PostgreSQL type | Nullable | Default / key |
|---|---|---|---|
| id | UUID | No | PK; gen_random_uuid() |
| provider | TEXT | No | Part of composite UNIQUE |
| provider_user_id | TEXT | No | Part of composite UNIQUE |
| email | TEXT | Yes | — |
| display_name | TEXT | No | Empty string |
| avatar_url | TEXT | Yes | — |
| created_at | TIMESTAMPTZ | No | now() |
| last_login_at | TIMESTAMPTZ | No | now() |

Constraints: PRIMARY KEY (id); UNIQUE (provider, provider_user_id); CHECK provider IN ('google', 'facebook', 'email').

### email_credentials
Stores credentials for email authentication; each account can have at most one credential record.

| Column | PostgreSQL type | Nullable | Default / key |
|---|---|---|---|
| user_id | UUID | No | PK, FK → social_users.id |
| normalized_email | TEXT | No | UNIQUE |
| password_hash | TEXT | No | — |

Constraints: PRIMARY KEY (user_id); UNIQUE (normalized_email); CHECK normalized_email = lower(trim(normalized_email)); FOREIGN KEY (user_id) REFERENCES social_users(id) ON DELETE CASCADE.

### social_sessions
Stores hashed session identifiers and expiry timestamps.

| Column | PostgreSQL type | Nullable | Default / key |
|---|---|---|---|
| token_hash | CHAR(64) | No | PK |
| user_id | UUID | No | FK → social_users.id |
| created_at | TIMESTAMPTZ | No | now() |
| expires_at | TIMESTAMPTZ | No | — |

Constraints: PRIMARY KEY (token_hash); CHECK token_hash matches 64 lowercase hexadecimal characters; FOREIGN KEY (user_id) REFERENCES social_users(id) ON DELETE CASCADE.

### user_diary_entries
Stores individual meal diary records linked to a user. Nutrient values may be unknown (NULL); the schema does not require measured portion sizes.

| Column | PostgreSQL type | Nullable | Default / key |
|---|---|---|---|
| id | UUID | No | PK; gen_random_uuid() |
| user_id | UUID | No | FK → social_users.id |
| eaten_on | DATE | No | — |
| food_name | TEXT | No | — |
| meal_category | TEXT | No | 'other' |
| calories | NUMERIC | Yes | — |
| protein | NUMERIC | Yes | — |
| carbs | NUMERIC | Yes | — |
| fat | NUMERIC | Yes | — |
| created_at | TIMESTAMPTZ | No | now() |

Constraints: PRIMARY KEY (id); FOREIGN KEY (user_id) REFERENCES social_users(id) ON DELETE CASCADE; each of calories, protein, carbs and fat must be NULL or greater than or equal to zero.

## 2. Relationships

| Parent | Child | Cardinality | Foreign key |
|---|---|---|---|
| social_users | email_credentials | 1 : 0..1 | user_id (also PK) |
| social_users | social_sessions | 1 : 0..N | user_id |
| social_users | user_diary_entries | 1 : 0..N | user_id |

Every child row references exactly one user. All three foreign keys use ON DELETE CASCADE. The email credential primary key prevents multiple credential records for one user.

## 3. Scope and privacy

The four baseline tables described above contain 25 columns and 16 named primary-key, foreign-key, unique and check constraints. The extension below adds the profile, plan and saved-report tables. The ERD represents stored database entities, not every application feature.

This document includes schema metadata only: no real user rows, passwords, session tokens, connection strings or other secrets. No database migration or application code change is required for this documentation.


## 4. Account metadata extension — verified 28/11/2026

The additive migration [002_account_metadata.sql](../database/migrations/002_account_metadata.sql) was applied on Neon after PostgreSQL CI passed. Live catalog now contains seven tables: the original four and `user_profiles`, `user_plans`, `user_saved_reports`. The new tables have RLS enabled and 14 PK/FK/UNIQUE/CHECK constraints in total. See the [updated ERD and scope](ACCOUNT_SCHEMA_PROPOSAL.md). These are metadata tables only; existing local profiles, plan details and reports have not been uploaded. No real user rows were read during verification.

### Metadata tables

Each table references `social_users(id)` with `ON DELETE CASCADE`. Migration 002 enables row-level security on all three tables and revokes public access.

| Table | Fields | Keys and constraints |
|---|---|---|
| `user_profiles` | `user_id`, `display_name`, `locale`, `timezone`, `updated_at` | `user_id` is the PK and FK. Display name, locale and timezone are limited to 120, 20 and 80 characters. |
| `user_plans` | `id`, `user_id`, `title`, `start_on`, `end_on`, `created_at` | UUID PK and owner FK. The trimmed title is 1–120 characters, and the end date is on or after the start date. |
| `user_saved_reports` | `id`, `user_id`, `period_start`, `period_end`, `days_recorded`, `created_at` | UUID PK and owner FK. The owner and reporting period form a unique key. The end date is on or after the start date, and the recorded-day count is within the period's length. |

For a fresh database, apply [the base PostgreSQL schema](../database/schema.sql) first, then [migration 002](../database/migrations/002_account_metadata.sql). Email authentication uses `email_credentials` and the provider constraint in the base schema.
