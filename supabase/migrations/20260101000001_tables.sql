-- Moshun Sessions Tracker & Artist Portal
-- Migration 1: core tables
-- ---------------------------------------------------------------------------
-- Note: `auth.users` (Supabase managed) is the source of truth for login
-- identities. `team_members` extends it with app-specific profile + role for
-- the admin side. Artists never get a Supabase auth account -- they are
-- authenticated implicitly by possession of a secure invitation token, and
-- all artist-portal reads/writes go through server-side code using the
-- service role key (never exposed to the browser). This keeps RLS simple:
-- every table below is only reachable by authenticated team members.
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- team_members
-- ---------------------------------------------------------------------------
create table team_members (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role team_role not null default 'viewer',
  avatar_url text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create trigger trg_team_members_updated_at before update on team_members
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- artists
-- ---------------------------------------------------------------------------
create table artists (
  id uuid primary key default gen_random_uuid(),
  artist_name text not null,
  legal_name text,
  pronouns text,
  profile_photo_url text,
  email text,
  phone text,
  city text,
  state text,
  country text,
  genre text,
  subgenre text,
  biography text,
  short_biography text,
  instagram text,
  tiktok text,
  youtube text,
  spotify text,
  apple_music text,
  website text,
  soundcloud text,
  management_contact text,
  booking_contact text,
  publicist_contact text,
  audience_size integer,
  average_engagement numeric(6, 3),
  priority_level text,
  artist_tier artist_tier not null default 'new_prospect',
  relationship_status relationship_status not null default 'not_contacted',
  tags text[] not null default '{}',
  notes text,
  date_added date not null default current_date,
  source_of_discovery text,
  referral_source text,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_artists_relationship_status on artists(relationship_status) where deleted_at is null;
create index idx_artists_tier on artists(artist_tier) where deleted_at is null;
create index idx_artists_name on artists using btree (lower(artist_name));
create index idx_artists_tags on artists using gin (tags);
create trigger trg_artists_updated_at before update on artists
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- artist_contacts
-- ---------------------------------------------------------------------------
create table artist_contacts (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references artists(id) on delete cascade,
  contact_type text not null,
  name text,
  email text,
  phone text,
  company text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_artist_contacts_artist on artist_contacts(artist_id);
create trigger trg_artist_contacts_updated_at before update on artist_contacts
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- artist_social_links
-- ---------------------------------------------------------------------------
create table artist_social_links (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references artists(id) on delete cascade,
  platform text not null,
  handle text,
  url text,
  followers integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (artist_id, platform)
);
create trigger trg_artist_social_links_updated_at before update on artist_social_links
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- sessions  (artist_submission_id FK added after artist_submissions exists)
-- ---------------------------------------------------------------------------
create table sessions (
  id uuid primary key default gen_random_uuid(),
  session_title text not null,
  artist_id uuid references artists(id) on delete set null,
  song_title text,
  song_id uuid, -- FK added after songs table exists
  session_type session_type not null default 'studio_session',
  location text,
  shoot_date date,
  call_time time,
  estimated_end_time time,
  release_date date,
  crew text,
  equipment_needed text,
  production_notes text,
  production_stage production_stage not null default 'artist_identified',
  sponsor_id uuid, -- FK added after partners table exists
  venue_partner_id uuid, -- FK added after partners table exists
  estimated_budget numeric(10, 2),
  actual_cost numeric(10, 2),
  submission_source text,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_sessions_artist on sessions(artist_id);
create index idx_sessions_stage on sessions(production_stage) where deleted_at is null;
create index idx_sessions_shoot_date on sessions(shoot_date);
create trigger trg_sessions_updated_at before update on sessions
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- invitations
-- ---------------------------------------------------------------------------
create table invitations (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete set null,
  email text,
  phone text,
  contact_method contact_method,
  invitation_type invitation_type not null default 'new_artist',
  token text not null unique default encode(gen_random_bytes(32), 'hex'),
  status invitation_status not null default 'draft',
  date_sent timestamptz,
  expires_at timestamptz,
  opened_at timestamptz,
  first_opened_at timestamptz,
  form_started_at timestamptz,
  submitted_at timestamptz,
  reminder_count integer not null default 0,
  last_reminder_at timestamptz,
  assigned_team_member_id uuid references team_members(id),
  related_session_id uuid references sessions(id) on delete set null,
  welcome_message text,
  notes text,
  revoked_at timestamptz,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_invitations_artist on invitations(artist_id);
create index idx_invitations_token on invitations(token);
create index idx_invitations_status on invitations(status) where deleted_at is null;
create trigger trg_invitations_updated_at before update on invitations
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- artist_submissions
-- ---------------------------------------------------------------------------
create table artist_submissions (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete set null,
  invitation_id uuid references invitations(id) on delete set null,
  session_id uuid references sessions(id) on delete set null,
  status submission_status not null default 'not_started',
  review_status review_status not null default 'new',
  assigned_reviewer_id uuid references team_members(id),
  current_step submission_section_key not null default 'welcome',
  reference_number text not null unique default ('MS-' || upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8))),
  submitted_at timestamptz,
  approved_at timestamptz,
  declined_at timestamptz,
  reopened_at timestamptz,
  artist_status artist_status_stage,
  submission_metadata jsonb not null default '{}'::jsonb, -- ip, user agent captured at submit
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_submissions_artist on artist_submissions(artist_id);
create index idx_submissions_invitation on artist_submissions(invitation_id);
create index idx_submissions_status on artist_submissions(status) where deleted_at is null;
create trigger trg_artist_submissions_updated_at before update on artist_submissions
  for each row execute function set_updated_at();

-- back-fill the deferred FK on sessions now that artist_submissions exists
alter table sessions add column artist_submission_id uuid references artist_submissions(id) on delete set null;
create index idx_sessions_submission on sessions(artist_submission_id);

-- ---------------------------------------------------------------------------
-- submission_sections  (per-step save-and-continue state)
-- ---------------------------------------------------------------------------
create table submission_sections (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references artist_submissions(id) on delete cascade,
  section_key submission_section_key not null,
  status text not null default 'not_started', -- not_started | in_progress | completed
  data jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (submission_id, section_key)
);
create trigger trg_submission_sections_updated_at before update on submission_sections
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- submission_answers  (flattened, searchable/exportable Q&A)
-- ---------------------------------------------------------------------------
create table submission_answers (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references artist_submissions(id) on delete cascade,
  section_id uuid references submission_sections(id) on delete cascade,
  field_key text not null,
  field_label text,
  value text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (submission_id, field_key)
);
create trigger trg_submission_answers_updated_at before update on submission_answers
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- agreements  (admin-managed terms document, versioned)
-- ---------------------------------------------------------------------------
create table agreements (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Moshun Sessions Terms & Expectations',
  version integer not null default 1,
  is_active boolean not null default true,
  sections jsonb not null default '[]'::jsonb, -- [{key,title,body,requires_acknowledgment}]
  legal_disclaimer text not null default
    'This agreement is provided as a working draft and does not constitute legal advice. Moshun Sessions intends for this language to be reviewed and finalized by an attorney.',
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_agreements_updated_at before update on agreements
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- agreement_acceptances
-- ---------------------------------------------------------------------------
create table agreement_acceptances (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references artist_submissions(id) on delete cascade,
  agreement_id uuid not null references agreements(id),
  agreement_version integer not null,
  full_legal_name text not null,
  signature_text text not null,
  signed_at timestamptz not null default now(),
  ip_address text,
  user_agent text,
  acknowledgments jsonb not null default '{}'::jsonb, -- {termKey: boolean}
  consent_given boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_agreement_acceptances_submission on agreement_acceptances(submission_id);

-- ---------------------------------------------------------------------------
-- songs
-- ---------------------------------------------------------------------------
create table songs (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete set null,
  submission_id uuid references artist_submissions(id) on delete set null,
  title text not null,
  version_label text,
  duration_seconds integer,
  release_status text, -- unreleased | released | upcoming
  release_date date,
  public_link text,
  producer_name text,
  featured_artists text,
  songwriters text,
  explicit boolean not null default false,
  genre text,
  mood text,
  energy_level text,
  song_summary text,
  meaning text,
  selection_reason text,
  important_lyrics text,
  performance_notes text,
  clean_version_instructions text,
  has_backing_vocals boolean,
  mic_preference text, -- handheld | stand
  needs_playback boolean,
  live_vocals_over_track boolean,
  special_technical_requirements text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_songs_artist on songs(artist_id);
create index idx_songs_submission on songs(submission_id);
create trigger trg_songs_updated_at before update on songs
  for each row execute function set_updated_at();

alter table sessions add constraint fk_sessions_song foreign key (song_id) references songs(id) on delete set null;

-- ---------------------------------------------------------------------------
-- files  (canonical storage record)
-- ---------------------------------------------------------------------------
create table files (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'moshun-uploads',
  storage_path text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  purpose file_purpose not null default 'other',
  uploaded_by_artist boolean not null default false,
  uploaded_by uuid references team_members(id),
  submission_id uuid references artist_submissions(id) on delete set null,
  is_replacement_requested boolean not null default false,
  replacement_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_files_submission on files(submission_id);
create trigger trg_files_updated_at before update on files
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- song_files
-- ---------------------------------------------------------------------------
create table song_files (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references songs(id) on delete cascade,
  file_id uuid not null references files(id) on delete cascade,
  file_role file_purpose not null,
  created_at timestamptz not null default now(),
  unique (song_id, file_id)
);

-- ---------------------------------------------------------------------------
-- artist_files
-- ---------------------------------------------------------------------------
create table artist_files (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references artists(id) on delete cascade,
  submission_id uuid references artist_submissions(id) on delete set null,
  file_id uuid not null references files(id) on delete cascade,
  file_role file_purpose not null,
  created_at timestamptz not null default now(),
  unique (artist_id, file_id)
);
create index idx_artist_files_artist on artist_files(artist_id);

-- ---------------------------------------------------------------------------
-- session_artists  (supports multi-artist sessions)
-- ---------------------------------------------------------------------------
create table session_artists (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  artist_id uuid not null references artists(id) on delete cascade,
  role text not null default 'featured',
  created_at timestamptz not null default now(),
  unique (session_id, artist_id)
);

-- ---------------------------------------------------------------------------
-- availability (logistics step)
-- ---------------------------------------------------------------------------
create table availability (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references artist_submissions(id) on delete cascade,
  artist_id uuid references artists(id) on delete cascade,
  session_id uuid references sessions(id) on delete set null,
  preferred_dates date[] not null default '{}',
  preferred_days_of_week text[] not null default '{}',
  preferred_times text,
  unavailable_dates date[] not null default '{}',
  travel_limitations text,
  transportation_method text,
  parking_needs text,
  accessibility_needs text,
  guest_count integer,
  guest_names text,
  wardrobe_changes integer,
  makeup_artist_attending boolean,
  manager_attending boolean,
  photographer_attending boolean,
  dietary_restrictions text,
  emergency_contact text,
  special_accommodations text,
  scheduling_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_availability_submission on availability(submission_id);
create trigger trg_availability_updated_at before update on availability
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- interview_questions  (admin-editable, supports multiple templates)
-- ---------------------------------------------------------------------------
create table interview_questions (
  id uuid primary key default gen_random_uuid(),
  template_name text not null default 'default',
  question_text text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_interview_questions_updated_at before update on interview_questions
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- interview_answers
-- ---------------------------------------------------------------------------
create table interview_answers (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references artist_submissions(id) on delete cascade,
  session_id uuid references sessions(id) on delete set null,
  question_id uuid references interview_questions(id) on delete set null,
  question_text text not null,
  answer_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_interview_answers_submission on interview_answers(submission_id);
create trigger trg_interview_answers_updated_at before update on interview_answers
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- partners
-- ---------------------------------------------------------------------------
create table partners (
  id uuid primary key default gen_random_uuid(),
  partner_type partner_type not null default 'venue',
  company text not null,
  relationship_stage partner_stage not null default 'prospect',
  proposal text,
  estimated_value numeric(10, 2),
  follow_up_date date,
  deliverables text,
  notes text,
  past_collaborations text,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create trigger trg_partners_updated_at before update on partners
  for each row execute function set_updated_at();

alter table sessions add constraint fk_sessions_sponsor foreign key (sponsor_id) references partners(id) on delete set null;
alter table sessions add constraint fk_sessions_venue foreign key (venue_partner_id) references partners(id) on delete set null;

-- ---------------------------------------------------------------------------
-- partner_contacts
-- ---------------------------------------------------------------------------
create table partner_contacts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id) on delete cascade,
  name text,
  role text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_partner_contacts_updated_at before update on partner_contacts
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- session_partners
-- ---------------------------------------------------------------------------
create table session_partners (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  partner_id uuid not null references partners(id) on delete cascade,
  role text,
  created_at timestamptz not null default now(),
  unique (session_id, partner_id)
);

-- ---------------------------------------------------------------------------
-- deliverables
-- ---------------------------------------------------------------------------
create table deliverables (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  platform content_platform not null,
  item_key text not null,
  title text not null,
  status deliverable_status not null default 'not_started',
  due_date date,
  assigned_to uuid references team_members(id),
  file_id uuid references files(id) on delete set null,
  artist_approval boolean not null default false,
  internal_approval boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_deliverables_session on deliverables(session_id);
create trigger trg_deliverables_updated_at before update on deliverables
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- outreach_templates
-- ---------------------------------------------------------------------------
create table outreach_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_method contact_method not null default 'email',
  subject text,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_outreach_templates_updated_at before update on outreach_templates
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- outreach
-- ---------------------------------------------------------------------------
create table outreach (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references artists(id) on delete cascade,
  contact_method contact_method not null default 'email',
  date_contacted date not null default current_date,
  message_sent text,
  response text,
  follow_up_date date,
  follow_up_count integer not null default 0,
  last_response_at timestamptz,
  invitation_id uuid references invitations(id) on delete set null,
  portal_completed boolean not null default false,
  assigned_team_member_id uuid references team_members(id),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_outreach_artist on outreach(artist_id);
create trigger trg_outreach_updated_at before update on outreach
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- content_templates
-- ---------------------------------------------------------------------------
create table content_templates (
  id uuid primary key default gen_random_uuid(),
  category text not null, -- welcome_copy | terms | deliverables | responsibilities | interview_questions |
                           -- outreach | reminder | submission_confirmation | correction_request |
                           -- approval_message | shoot_reminder | thank_you | release_announcement |
                           -- instagram_caption | youtube_description | youtube_title | hashtag_group |
                           -- credits_format | sponsor_language | venue_language
  name text not null,
  platform content_platform,
  tone text,
  length text,
  body text not null,
  variables text[] not null default '{}',
  is_active boolean not null default true,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_content_templates_updated_at before update on content_templates
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- content_items  (a piece of content tied to a session, e.g. "IG Performance Post")
-- ---------------------------------------------------------------------------
create table content_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  platform content_platform not null,
  item_key text not null, -- cinematic_intro | performance | conversation | bts | story | teaser | announcement | full_episode | ...
  title text not null,
  status content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_content_items_session on content_items(session_id);
create trigger trg_content_items_updated_at before update on content_items
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- generated_content
-- ---------------------------------------------------------------------------
create table generated_content (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references content_items(id) on delete cascade,
  tone text not null default 'cinematic',
  length text not null default 'medium',
  generated_fields jsonb not null default '{}'::jsonb, -- {hook, mainCaption, artistIntro, songInfo, storyContext, artistQuote, cta, tags, collaborators, credits, sponsorMentions, venueMentions, hashtags, title, description, chapters, pinnedComment, thumbnailText, ...}
  current_fields jsonb not null default '{}'::jsonb,
  approved_fields jsonb,
  status content_status not null default 'draft',
  generated_by text not null default 'template', -- template | ai
  ai_provider text,
  ai_model text,
  tokens_used integer,
  generation_log jsonb not null default '[]'::jsonb,
  edited_by uuid references team_members(id),
  approved_by uuid references team_members(id),
  generated_at timestamptz not null default now(),
  approved_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_generated_content_item on generated_content(content_item_id);
create trigger trg_generated_content_updated_at before update on generated_content
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- content_versions  (revision history of generated_content edits)
-- ---------------------------------------------------------------------------
create table content_versions (
  id uuid primary key default gen_random_uuid(),
  generated_content_id uuid not null references generated_content(id) on delete cascade,
  version_number integer not null,
  fields jsonb not null default '{}'::jsonb,
  edited_by uuid references team_members(id),
  note text,
  created_at timestamptz not null default now()
);
create index idx_content_versions_content on content_versions(generated_content_id);

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  assigned_to uuid references team_members(id),
  due_date date,
  priority task_priority not null default 'medium',
  status task_status not null default 'todo',
  notes text,
  artist_id uuid references artists(id) on delete cascade,
  submission_id uuid references artist_submissions(id) on delete cascade,
  session_id uuid references sessions(id) on delete cascade,
  deliverable_id uuid references deliverables(id) on delete cascade,
  partner_id uuid references partners(id) on delete cascade,
  content_item_id uuid references content_items(id) on delete cascade,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_tasks_status on tasks(status) where deleted_at is null;
create index idx_tasks_due_date on tasks(due_date);
create index idx_tasks_assigned on tasks(assigned_to);
create trigger trg_tasks_updated_at before update on tasks
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- analytics
-- ---------------------------------------------------------------------------
create table analytics (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid references content_items(id) on delete cascade,
  deliverable_id uuid references deliverables(id) on delete cascade,
  artist_id uuid references artists(id) on delete cascade,
  session_id uuid references sessions(id) on delete cascade,
  platform content_platform not null,
  recorded_date date not null default current_date,
  views integer default 0,
  likes integer default 0,
  comments integer default 0,
  shares integer default 0,
  saves integer default 0,
  watch_time_seconds integer default 0,
  avg_watch_duration_seconds integer default 0,
  completion_rate numeric(5, 2),
  new_followers integer default 0,
  profile_visits integer default 0,
  link_clicks integer default 0,
  subscribers_gained integer default 0,
  collaboration_accepted boolean,
  artist_reposted boolean,
  entered_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_analytics_artist on analytics(artist_id);
create index idx_analytics_session on analytics(session_id);
create index idx_analytics_platform on analytics(platform);
create trigger trg_analytics_updated_at before update on analytics
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- notes  (polymorphic; internal / private admin notes)
-- ---------------------------------------------------------------------------
create table notes (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null, -- artist | submission | session | partner | task | deliverable
  entity_id uuid not null,
  author_id uuid references team_members(id),
  body text not null,
  is_private boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index idx_notes_entity on notes(entity_type, entity_id);
create trigger trg_notes_updated_at before update on notes
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- activity_log
-- ---------------------------------------------------------------------------
create table activity_log (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  actor_type text not null default 'system', -- team_member | artist | system
  actor_id uuid,
  action text not null,
  description text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index idx_activity_log_entity on activity_log(entity_type, entity_id);
create index idx_activity_log_created on activity_log(created_at desc);

-- ---------------------------------------------------------------------------
-- content_calendar
-- ---------------------------------------------------------------------------
create table content_calendar (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  item_type text not null, -- shoot | edit_deadline | artist_approval | ig_post | yt_upload | short |
                            -- sponsor_post | venue_announcement | artist_release | artist_show
  platform content_platform,
  starts_at timestamptz not null,
  ends_at timestamptz,
  artist_id uuid references artists(id) on delete cascade,
  session_id uuid references sessions(id) on delete cascade,
  color text default '#2563eb',
  notes text,
  created_by uuid references team_members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_content_calendar_starts on content_calendar(starts_at);
create index idx_content_calendar_artist on content_calendar(artist_id);
create trigger trg_content_calendar_updated_at before update on content_calendar
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references team_members(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text,
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index idx_notifications_recipient on notifications(recipient_id, read_at);

-- ---------------------------------------------------------------------------
-- app_settings  (singleton row: brand, portal defaults, AI provider config)
-- ---------------------------------------------------------------------------
create table app_settings (
  id integer primary key default 1,
  brand jsonb not null default '{
    "name": "Moshun Sessions",
    "logoUrl": null,
    "primaryColor": "#2563eb",
    "socialLinks": {}
  }'::jsonb,
  portal jsonb not null default '{
    "welcomeMessage": "Welcome to Moshun Sessions. We are excited to bring your story and your sound to life.",
    "welcomeVideoUrl": null,
    "estimatedCompletionMinutes": 25
  }'::jsonb,
  uploads jsonb not null default '{
    "maxFileSizeMb": 250,
    "allowedAudioTypes": ["audio/wav", "audio/mpeg", "audio/mp3"],
    "allowedImageTypes": ["image/jpeg", "image/png", "image/webp"],
    "allowedDocTypes": ["application/pdf"]
  }'::jsonb,
  ai_provider jsonb not null default '{
    "provider": "none",
    "model": null
  }'::jsonb,
  default_credits text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint app_settings_singleton check (id = 1)
);
create trigger trg_app_settings_updated_at before update on app_settings
  for each row execute function set_updated_at();
