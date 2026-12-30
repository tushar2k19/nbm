# National Bamboo Mission (NBM) — Portal & MIS Reference Codebase

Reference implementation of the National Bamboo Mission public portal and State/Central MIS workflow, prepared by Grant Thornton Bharat LLP for NIC handover. Terms of use are in [LICENSE](LICENSE).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, TanStack Router, TanStack Query, Tailwind CSS v4, Radix UI, Recharts, `i18next`
- **Backend (Reference API):** TanStack Start (Nitro / Node.js 22+)
- **Database:** MySQL 8 (`mysql2`)

## Project Structure

```text
mysql/                  # Full MySQL schema (schema.sql) and incremental migrations
scripts/                # Local MySQL setup, seeding, and PDF helper scripts
src/
  components/           # UI components (public portal + MIS editor/reviewer/central views)
  data/                 # Static portal datasets, dropdowns, and state/LGD references
  lib/                  # Client API helpers, auth context, Excel/PDF exports, i18n utils
  routes/               # File-based pages and /api/* server endpoints
  server/               # Server-side DB pool, auth/JWT, mail delivery, rate-limiting, MIS logic
public/                 # Static documents, GeoJSON maps, and web manifest
```

## Database Schema (`mysql/`)

The complete database definition is in `mysql/schema.sql`, with incremental migrations in `mysql/002_*.sql` through `mysql/008_*.sql`.

Core tables:

- `portal_users` — Login credentials (`id`, `email`, `password_hash`, `created_at`)
- `state_users` — Officer profiles and RBAC roles (`state_editor`, `state_reviewer`, `nbm_central`) scoped by `state_code`
- `monthly_entries` — Monthly physical/financial progress entries, beneficiary details, participant counts (`total_males`, `total_females`), and workflow status
- `entry_comments` — Threaded review comments linked to `monthly_entries`
- `password_reset_tokens` — Invite and password-reset token hashes
- `email_outbox` — Outbound email log / dev mailbox fallback
- `portal_reminders` — Audit log of compliance reminder emails sent from the central board

Also defined in `mysql/schema.sql` but **not used by any API or UI** (schema placeholders only):

- `submission_cycles`
- `reminders`

## Reference API Endpoints (`src/routes/api/`)

### Authentication (`/api/auth/*`)

- `POST /api/auth/login` — Authenticate officer credentials and issue session cookie/JWT
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/session` — Return current authenticated user and `state_users` profile
- `POST /api/auth/forgot-password` — Generate password-reset token and queue/send reset email
- `GET / POST /api/auth/password-reset` — Validate reset/invite token and set new password

### MIS Portal (`/api/portal/*` & `/api/mailbox/*`)

- `GET / POST / PUT / PATCH /api/portal/monthly-entries` — List, create, update, submit drafts, or review monthly entries
- `GET / POST / PATCH /api/portal/entry-comments` — Fetch comment thread, add review comment, or mark comments resolved
- `GET / POST /api/portal/reporting-compliance` — Fetch central reporting compliance matrix and send reminders
- `GET /api/portal/reporting-compliance-preview` — Preview compliance reminder email content
- `GET / POST / PATCH /api/portal/state-users` — Manage state officer accounts (`nbm_central` role)
- `GET /api/mailbox/:id` — Fetch stored dev outbox message (`nbm_central` role)

## Local Setup

1. Install dependencies (Node.js `>=22` required):
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure MySQL and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
3. Initialize MySQL schema and seed test portal accounts:
   ```bash
   npm run db:setup-mysql
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```
