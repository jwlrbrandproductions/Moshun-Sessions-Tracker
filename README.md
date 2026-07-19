# Moshun Sessions Tracker & Artist Portal

A production tracker for the Moshun Sessions team and a branded, invitation-only
portal where artists review the process, accept terms, submit their
information, upload their performance song, and hand off everything needed to
create and publish their episode.

Submitting the portal automatically creates/updates the artist record, opens a
session draft, builds a deliverables checklist and task list, and generates
editable Instagram/YouTube copy drafts for the team to review and approve.

## Tech stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, Storage, Row Level Security)
- React Hook Form + Zod
- Recharts, Lucide icons, react-dropzone

## Project status: Phase 1–2 MVP

The core workflow described below is fully implemented and wired to a real
Supabase schema — not a static mockup:

```
Admin creates artist
  → Admin sends secure invitation
  → Artist opens branded portal (10-step form, save & continue later)
  → Artist reads process, terms, and deliverables; accepts terms
  → Artist submits information and uploads song/files
  → Tracker import runs in one DB transaction (no duplicate artists/sessions)
  → Instagram + YouTube drafts are generated (template engine, AI-ready)
  → Admin reviews the submission, edits/approves drafts, assigns a reviewer
  → Session moves into scheduling and production (Kanban-style stage select,
    deliverables checklist, task list)
```

All 13 admin nav sections (Dashboard, Artists, Sessions, Invitations,
Submissions, Outreach, Content, Calendar, Analytics, Partners, Tasks,
Templates, Settings) are real pages backed by the schema below — Calendar is a
list view rather than full drag-and-drop, and Analytics is manual-entry only,
which are the two areas most worth expanding next (see "Roadmap").

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the Project URL, `anon public` key,
   and `service_role` key into a local `.env` (copy `.env.example` first).
3. Run the migrations in `supabase/migrations/` **in filename order**, either:
   - via the Supabase CLI: `supabase link --project-ref <ref>` then
     `supabase db push`, or
   - by pasting each file's contents into the SQL Editor in the Supabase
     dashboard, in order (`..._extensions_and_enums.sql` →
     `..._tables.sql` → `..._rls.sql` → `..._finalize_submission.sql` →
     `..._storage.sql`).
4. Optionally load `supabase/seed.sql` (SQL Editor, or `supabase db reset`
   locally) for a demo artist, invitation, submission, session, and generated
   captions to explore the admin dashboard immediately.

### Storage bucket

`supabase/migrations/20260101000004_storage.sql` creates a private
`moshun-uploads` bucket. Every file the artist portal or admin dashboard
touches goes through server-side code using the **service role key** — the
browser never talks to Storage directly, so no `storage.objects` policies are
required. If you'd rather create the bucket by hand: Storage → New bucket →
name `moshun-uploads` → **Private**.

### Authentication (admin/team side)

Artists never get a Supabase Auth account — their only "login" is the secure
token in their invitation link. Team members do use Supabase Auth:

1. Authentication → Providers → enable **Email**.
2. Authentication → Users → **Add user** (or invite by email) for each team
   member.
3. In the SQL Editor, add a matching row so they can sign in to `/login`:

   ```sql
   insert into team_members (id, full_name, email, role)
   values ('<auth-user-uuid-from-step-2>', 'Jordan Lee', 'jordan@moshunsessions.com', 'owner');
   ```

   Roles: `owner`, `admin`, `producer`, `editor`, `social_media_manager`,
   `viewer`. Owners/admins can manage the roster from Admin → Settings once
   signed in.

## 2. Configure environment variables

```bash
cp .env.example .env
```

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | **Server-only.** Never exposed to the browser — used by the artist portal server actions/route handlers and the tracker-import transaction. |
| `NEXT_PUBLIC_APP_URL` | yes | Base URL used when generating invite links, e.g. `http://localhost:3000` |
| `AI_PROVIDER` | no | `none` (default), `anthropic`, or `openai` |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | no | Only needed if you set `AI_PROVIDER` |
| `AI_MODEL` | no | Overrides the default model for the chosen provider |

## 3. Run it locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

- **Admin workflow:** `/login` → sign in with a team member account → land on
  `/admin/dashboard`. Add an artist (Admin → Artists), invite them
  (Admin → Invitations → Invite artist), then use **Copy link** on the
  invitation row.
- **Artist workflow:** open the copied link
  (`/artist-portal/<token>`) in a private/incognito window, walk through
  the 10 steps, upload a small test file for the two required uploads, and
  submit. Back in the admin dashboard you should see the new/updated artist,
  a new session, a deliverables checklist, tasks, and draft Instagram/YouTube
  copy waiting for review under Admin → Submissions.
- If you loaded `supabase/seed.sql`, `/admin/submissions` already has one demo
  submission (reference `MS-DEMO0001`) with generated captions to look at
  without going through the whole flow.

## 4. Connecting an AI provider later

Content generation is fully usable without any AI key — every draft (captions,
titles, descriptions, hashtags) comes from the deterministic template engine
in `src/lib/content-generation/templates.ts`, which never invents facts and
marks missing information as `[INCOMPLETE: ...]` instead.

To turn on AI-assisted drafts:

1. Set `AI_PROVIDER=anthropic` (or `openai`) and the matching API key in
   `.env`.
2. Optionally set `AI_MODEL`.
3. Regenerate a draft from Admin → Content, Admin → Submissions, or a session
   page — `src/lib/content-generation/provider.ts` will call the provider,
   retry once on failure, and fall back to the template engine automatically
   if the call errors or returns invalid JSON. Every attempt is recorded in
   `generated_content.generation_log`.

The provider layer is a thin `fetch` wrapper with no SDK dependency, so
swapping in another OpenAI-compatible endpoint just means adding a branch in
`callAIProvider()`.

## Architecture notes

- **Why the service-role client exists** (`src/lib/supabase/admin.ts`,
  guarded with the `server-only` package): the public artist portal has no
  Supabase Auth session to authorize against RLS. Instead, every portal
  server action/route handler validates the invitation token first
  (`src/lib/portal-auth.ts`), then uses the service-role client — which is
  never imported into a Client Component. All other tables are locked down by
  RLS to authenticated `team_members` only (`supabase/migrations/..._rls.sql`).
- **Duplicate-safe submission**: `finalize_artist_submission` (Postgres
  function, `supabase/migrations/..._finalize_submission.sql`) does the
  artist match-or-create, session creation, deliverables/task list, and
  activity logging in one transaction, and is idempotent — calling it twice
  for an already-finalized submission just returns the existing IDs instead
  of creating duplicates.
- **Save & continue later**: each of the 10 portal steps is validated and
  persisted independently to `submission_sections` as the artist moves
  forward, so reopening the same invitation link resumes exactly where they
  left off.
- **File uploads**: routed through `/api/portal/upload` (not a Server Action)
  specifically to get real upload-progress events via `XMLHttpRequest`, with
  drag-and-drop, type/size validation, and retry in
  `src/components/portal/file-upload-field.tsx`.

## Roadmap (not yet built)

- Full drag-and-drop Kanban/calendar views (currently: stage dropdowns + list
  views, which cover the same state changes without the drag interaction)
- Platform analytics integrations (currently manual entry)
- Email delivery for invitations/notifications (currently: copy-link + in-app
  notifications; the `notifications` table and activity log are structured
  so email delivery is a matter of adding a sender, not a schema change)
- PDF export (JSON/CSV export and browser print are implemented today)

## Repository layout

```
supabase/
  migrations/        Schema, RLS, the tracker-import transaction, storage bucket
  seed.sql            Demo artist/invitation/submission/session/captions
src/
  app/
    admin/            Protected admin dashboard (13 sections)
    artist-portal/    Public, token-gated multi-step portal + status page
    api/portal/upload Upload route handler (service role, progress-capable)
    login/            Team sign-in
  components/
    ui/               Brand UI kit (Button, Card, Badge, Dialog, Toast, …)
    admin/             Admin-only widgets
    portal/            Artist-portal widgets (wizard shell, steps, uploader)
  lib/
    actions/           Server Actions (artists, invitations, portal, submissions, content, …)
    content-generation/ Template engine + AI provider abstraction
    supabase/           Browser / server / admin (service-role) Supabase clients
    types/database.ts   Hand-written types mirroring the SQL schema
    validations/        Zod schemas
```
