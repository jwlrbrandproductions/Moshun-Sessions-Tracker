-- Moshun Sessions Tracker & Artist Portal — seed data
-- Safe to re-run: uses fixed UUIDs and ON CONFLICT DO NOTHING / upserts.
-- Run via `supabase db reset` (local) or paste into the SQL editor once
-- after applying the migrations.
-- ---------------------------------------------------------------------------

insert into app_settings (id) values (1) on conflict (id) do nothing;

-- Default interview question set for the "Moshun Conversation" step -------
insert into interview_questions (template_name, question_text, sort_order) values
  ('default', 'What does motion mean to you?', 1),
  ('default', 'What keeps you in motion?', 2),
  ('default', 'Who are you outside of music?', 3),
  ('default', 'How would you describe your story in one sentence?', 4),
  ('default', 'What inspired this song?', 5),
  ('default', 'What are you chasing right now?', 6),
  ('default', 'What obstacle have you had to overcome?', 7),
  ('default', 'What makes your artistry different?', 8),
  ('default', 'What should someone know after discovering you today?', 9),
  ('default', 'Who influenced your sound?', 10),
  ('default', 'What is your dream collaboration?', 11),
  ('default', 'What is next for you?', 12),
  ('default', 'What do you want people to remember about you?', 13),
  ('default', 'Is there anything you do not want discussed during the interview?', 14),
  ('default', 'Are there any topics you especially want covered?', 15)
on conflict do nothing;

-- Default terms & expectations agreement -----------------------------------
insert into agreements (id, title, version, is_active, sections) values (
  '00000000-0000-0000-0000-000000000001', 'Moshun Sessions Terms & Expectations', 1, true,
  '[
    {"key":"filming_permission","title":"Filming Permission","body":"You grant Moshun Sessions permission to film your performance, interview, and behind-the-scenes moments during your session.","requires_acknowledgment":true},
    {"key":"content_publication","title":"Content Publication Permission","body":"You grant Moshun Sessions permission to edit and publish the resulting content across Moshun Sessions owned channels.","requires_acknowledgment":true},
    {"key":"social_media_usage","title":"Social Media Usage","body":"Approved deliverables may be shared on Moshun Sessions social media accounts.","requires_acknowledgment":true},
    {"key":"promotional_usage","title":"Promotional Usage","body":"Short clips and stills may be used to promote Moshun Sessions and the episode.","requires_acknowledgment":true},
    {"key":"artist_likeness","title":"Artist Likeness","body":"You grant Moshun Sessions the right to use your name, image, and likeness in connection with the episode.","requires_acknowledgment":true},
    {"key":"music_ownership","title":"Music Ownership & Performance Rights","body":"You confirm you own or have secured the rights necessary to perform and record the selected song.","requires_acknowledgment":true},
    {"key":"song_clearance","title":"Artist Responsibility for Song Clearance","body":"You are solely responsible for ensuring your song is cleared for use, including any samples or collaborators.","requires_acknowledgment":true},
    {"key":"arrival_expectations","title":"Arrival Expectations","body":"Please arrive on time and prepared for your scheduled call time.","requires_acknowledgment":false},
    {"key":"cancellation_policy","title":"Cancellation & Rescheduling","body":"Notify Moshun Sessions as early as possible if you need to cancel or reschedule.","requires_acknowledgment":false},
    {"key":"guest_policy","title":"Guest Policy","body":"Guests should be listed in advance and are subject to space availability.","requires_acknowledgment":false},
    {"key":"wardrobe_expectations","title":"Wardrobe Expectations","body":"Come camera-ready; a Moshun Sessions producer can advise on wardrobe if needed.","requires_acknowledgment":false},
    {"key":"conduct","title":"Conduct","body":"All participants are expected to treat cast and crew with professionalism and respect.","requires_acknowledgment":false},
    {"key":"artist_review_process","title":"Artist Review Process","body":"You will have the opportunity to review deliverables before publication.","requires_acknowledgment":false},
    {"key":"revision_limits","title":"Revision Limits","body":"Standard packages include a limited number of revision rounds.","requires_acknowledgment":false},
    {"key":"delivery_expectations","title":"Delivery Expectations","body":"Final deliverables are provided according to the standard Moshun Sessions timeline.","requires_acknowledgment":false},
    {"key":"release_schedule","title":"Release Schedule","body":"Moshun Sessions determines the release schedule in coordination with the artist.","requires_acknowledgment":false},
    {"key":"tagging_collaboration","title":"Tagging & Collaboration Expectations","body":"You agree to tag Moshun Sessions and accept reasonable collaboration invitations on published posts.","requires_acknowledgment":true},
    {"key":"no_guarantee","title":"No Guarantee of Results","body":"Moshun Sessions makes no guarantee of views, followers, bookings, or industry placement.","requires_acknowledgment":true},
    {"key":"ownership","title":"Moshun Sessions Ownership of the Recorded Production","body":"Moshun Sessions owns the resulting audiovisual production.","requires_acknowledgment":true},
    {"key":"repost_permission","title":"Artist Permission to Repost","body":"You may repost approved deliverables with credit to Moshun Sessions.","requires_acknowledgment":false},
    {"key":"sponsor_venue","title":"Sponsor & Venue Integration","body":"Select episodes may include sponsor or venue integrations disclosed to you in advance.","requires_acknowledgment":false},
    {"key":"archival_use","title":"Archival Use","body":"Moshun Sessions may retain and use footage for archival and historical purposes.","requires_acknowledgment":false}
  ]'::jsonb
) on conflict (id) do nothing;

-- Example artist -------------------------------------------------------------
insert into artists (
  id, artist_name, legal_name, pronouns, email, phone, city, state, country,
  genre, subgenre, biography, short_biography, instagram, tiktok, youtube,
  spotify, audience_size, average_engagement, artist_tier, relationship_status,
  tags, source_of_discovery
) values (
  '10000000-0000-0000-0000-000000000001', 'Nova Reign', 'Alexandra Reyes', 'she/her',
  'nova.reign.music@example.com', '+1-555-0100', 'Atlanta', 'GA', 'USA',
  'R&B', 'Alt-Soul',
  'Nova Reign is an Atlanta-based R&B vocalist known for cinematic, atmospheric songwriting that blends live instrumentation with modern production.',
  'Atlanta R&B vocalist blending atmospheric soul with modern production.',
  '@novareignmusic', '@novareignmusic', 'novareignmusic',
  'novareign', 42000, 4.8, 'high_priority', 'submitted',
  array['r&b', 'atlanta', 'dream-artist-list'], 'Instagram discovery'
) on conflict (id) do nothing;

-- Example team member note: create the auth user first via Supabase Studio
-- or the auth admin API, then insert the matching team_members row, e.g.:
--   insert into team_members (id, full_name, email, role)
--   values ('<auth-user-uuid>', 'Jordan Lee', 'jordan@moshunsessions.com', 'owner');

-- Example invitation ---------------------------------------------------------
insert into invitations (
  id, artist_id, email, contact_method, invitation_type, token, status,
  date_sent, expires_at, welcome_message
) values (
  '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
  'nova.reign.music@example.com', 'email', 'dream_artist',
  'demo-token-nova-reign-0001', 'submitted', now() - interval '10 days',
  now() + interval '20 days',
  'Nova, we would love to bring your sound to the Moshun Sessions stage.'
) on conflict (id) do nothing;

-- Example completed submission ------------------------------------------------
insert into artist_submissions (
  id, artist_id, invitation_id, status, review_status, current_step,
  reference_number, submitted_at, artist_status
) values (
  '30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001', 'submitted', 'new', 'review',
  'MS-DEMO0001', now() - interval '2 days', 'under_review'
) on conflict (id) do nothing;

insert into songs (
  id, artist_id, submission_id, title, version_label, release_status,
  producer_name, genre, mood, energy_level, song_summary, meaning,
  selection_reason, has_backing_vocals, mic_preference, needs_playback,
  live_vocals_over_track
) values (
  '40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001', 'Undertow', 'Moshun Sessions acoustic version',
  'released', 'Marcus Ade', 'R&B', 'Reflective', 'Mid',
  'A slow-building R&B track about learning to stay afloat during change.',
  'Written after a year of major life transitions, "Undertow" is about choosing to keep moving instead of being pulled under.',
  'It is the song that best represents where I am right now as an artist.',
  true, 'handheld', false, true
) on conflict (id) do nothing;

insert into sessions (
  id, session_title, artist_id, song_title, song_id, session_type,
  production_stage, submission_source, artist_submission_id
) values (
  '50000000-0000-0000-0000-000000000001', 'Nova Reign — Undertow',
  '10000000-0000-0000-0000-000000000001', 'Undertow', '40000000-0000-0000-0000-000000000001',
  'studio_session', 'submission_reviewed', 'artist_portal', '30000000-0000-0000-0000-000000000001'
) on conflict (id) do nothing;

update artist_submissions set session_id = '50000000-0000-0000-0000-000000000001'
  where id = '30000000-0000-0000-0000-000000000001';

insert into session_artists (session_id, artist_id, role) values
  ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'featured')
on conflict do nothing;

-- Example generated captions --------------------------------------------------
insert into content_items (id, session_id, platform, item_key, title, status) values
  ('60000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'instagram', 'performance', 'Instagram — Performance Post', 'needs_review'),
  ('60000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000001', 'youtube', 'full_episode', 'YouTube — Full Episode', 'draft')
on conflict (id) do nothing;

insert into generated_content (
  content_item_id, tone, length, generated_fields, current_fields, status, generated_by
) values (
  '60000000-0000-0000-0000-000000000001', 'cinematic', 'medium',
  '{
    "hook": "Some songs do not ask permission to move you.",
    "mainCaption": "Nova Reign brings \"Undertow\" to Moshun Sessions — a reflective R&B moment about staying afloat through change.",
    "artistQuote": "It is the song that best represents where I am right now as an artist.",
    "cta": "Stream Undertow — link in bio.",
    "tags": ["@novareignmusic"],
    "hashtags": ["#MoshunSessions", "#NovaReign", "#RnB", "#Undertow"]
  }'::jsonb,
  '{
    "hook": "Some songs do not ask permission to move you.",
    "mainCaption": "Nova Reign brings \"Undertow\" to Moshun Sessions — a reflective R&B moment about staying afloat through change.",
    "artistQuote": "It is the song that best represents where I am right now as an artist.",
    "cta": "Stream Undertow — link in bio.",
    "tags": ["@novareignmusic"],
    "hashtags": ["#MoshunSessions", "#NovaReign", "#RnB", "#Undertow"]
  }'::jsonb,
  'needs_review', 'template'
) on conflict do nothing;

insert into generated_content (
  content_item_id, tone, length, generated_fields, current_fields, status, generated_by
) values (
  '60000000-0000-0000-0000-000000000002', 'cinematic', 'medium',
  '{
    "title": "Nova Reign – Undertow | Moshun Sessions",
    "description": "Nova Reign performs \"Undertow\" live for Moshun Sessions.\n\n[INCOMPLETE: streaming links not yet provided]",
    "tags": ["Nova Reign", "Undertow", "Moshun Sessions", "R&B"]
  }'::jsonb,
  '{
    "title": "Nova Reign – Undertow | Moshun Sessions",
    "description": "Nova Reign performs \"Undertow\" live for Moshun Sessions.\n\n[INCOMPLETE: streaming links not yet provided]",
    "tags": ["Nova Reign", "Undertow", "Moshun Sessions", "R&B"]
  }'::jsonb,
  'draft', 'template'
) on conflict do nothing;

insert into activity_log (entity_type, entity_id, actor_type, action, description) values
  ('submission', '30000000-0000-0000-0000-000000000001', 'artist', 'submitted', 'Nova Reign submitted their Moshun Sessions portal.'),
  ('session', '50000000-0000-0000-0000-000000000001', 'system', 'created', 'Session draft auto-created from artist submission.')
on conflict do nothing;
