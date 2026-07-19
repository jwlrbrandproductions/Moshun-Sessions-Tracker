-- Moshun Sessions Tracker & Artist Portal
-- Migration 2: Row Level Security
-- ---------------------------------------------------------------------------
-- All application tables are admin-only. The public artist portal never
-- talks to Supabase directly from the browser -- it goes through Next.js
-- server actions / route handlers that use the service role key after
-- validating the invitation token server-side. That keeps every RLS policy
-- here reduced to a single question: "is the caller an authenticated,
-- active team member?"
-- ---------------------------------------------------------------------------

create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from team_members tm
    where tm.id = auth.uid() and tm.deleted_at is null and tm.is_active
  );
$$;

create or replace function public.is_owner_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from team_members tm
    where tm.id = auth.uid() and tm.deleted_at is null and tm.is_active
      and tm.role in ('owner', 'admin')
  );
$$;

-- team_members: everyone on the team can see the roster; only owners/admins
-- can manage it; a member can always update their own row.
alter table team_members enable row level security;
create policy "team can view roster" on team_members for select using (is_team_member());
create policy "self or admin update" on team_members for update
  using (auth.uid() = id or is_owner_or_admin())
  with check (auth.uid() = id or is_owner_or_admin());
create policy "admin manage roster insert" on team_members for insert with check (is_owner_or_admin());
create policy "admin manage roster delete" on team_members for delete using (is_owner_or_admin());

-- Generic "team members get full access" policy applied to every remaining
-- application table.
do $$
declare
  t text;
  tables text[] := array[
    'artists', 'artist_contacts', 'artist_social_links',
    'sessions', 'invitations', 'artist_submissions', 'submission_sections',
    'submission_answers', 'agreements', 'agreement_acceptances', 'songs',
    'files', 'song_files', 'artist_files', 'session_artists', 'availability',
    'interview_questions', 'interview_answers', 'partners', 'partner_contacts',
    'session_partners', 'deliverables', 'outreach_templates', 'outreach',
    'content_templates', 'content_items', 'generated_content', 'content_versions',
    'tasks', 'analytics', 'notes', 'activity_log', 'content_calendar',
    'notifications', 'app_settings'
  ];
begin
  foreach t in array tables loop
    execute format('alter table %I enable row level security;', t);
    execute format(
      'create policy "team members full access" on %I for all using (is_team_member()) with check (is_team_member());',
      t
    );
  end loop;
end $$;
