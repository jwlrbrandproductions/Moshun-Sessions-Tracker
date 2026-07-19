-- Moshun Sessions Tracker & Artist Portal
-- Migration 3: transactional submission -> tracker conversion
-- ---------------------------------------------------------------------------
-- This single function performs the "AUTOMATIC TRACKER IMPORT" behavior
-- required when an artist finishes the portal. It runs as one Postgres
-- function call, so it is atomic: either the whole tracker import succeeds,
-- or none of it is written. It is idempotent -- calling it twice for the
-- same submission will not create duplicate artists, sessions, or deliverable
-- checklists.
--
-- Shaping of the incoming payload (validated + assembled by the Next.js
-- server action from the multi-step form data) happens in TypeScript;
-- this function is intentionally payload-driven rather than reading raw
-- submission_sections JSON itself, which keeps the SQL readable and keeps
-- validation logic in one place (Zod, application side).
-- ---------------------------------------------------------------------------

create or replace function public.finalize_artist_submission(
  p_submission_id uuid,
  p_payload jsonb
)
returns table (artist_id uuid, session_id uuid, song_id uuid, already_finalized boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission artist_submissions%rowtype;
  v_invitation invitations%rowtype;
  v_artist_id uuid;
  v_session_id uuid;
  v_song_id uuid;
  v_artist jsonb := coalesce(p_payload->'artist', '{}'::jsonb);
  v_song jsonb := coalesce(p_payload->'song', '{}'::jsonb);
  v_availability jsonb := coalesce(p_payload->'availability', '{}'::jsonb);
  v_link jsonb;
  v_deliverable jsonb;
  v_task jsonb;
  v_calendar_item jsonb;
  v_member record;
begin
  select * into v_submission from artist_submissions where id = p_submission_id for update;
  if not found then
    raise exception 'submission % not found', p_submission_id;
  end if;

  -- idempotency guard: if already converted, just return the existing links
  if v_submission.status = 'submitted' and v_submission.session_id is not null then
    return query select v_submission.artist_id, v_submission.session_id,
      (select s.song_id from sessions s where s.id = v_submission.session_id), true;
    return;
  end if;

  if v_submission.invitation_id is not null then
    select * into v_invitation from invitations where id = v_submission.invitation_id;
  end if;

  -- 1) match or create the artist record (never duplicate)
  v_artist_id := coalesce(v_submission.artist_id, v_invitation.artist_id);

  if v_artist_id is null and (v_artist->>'email') is not null then
    select id into v_artist_id from artists
      where lower(email) = lower(v_artist->>'email') and deleted_at is null
      limit 1;
  end if;

  if v_artist_id is null then
    insert into artists (
      artist_name, legal_name, pronouns, email, phone, city, state, country,
      genre, subgenre, biography, short_biography, management_contact,
      booking_contact, publicist_contact, source_of_discovery,
      relationship_status
    ) values (
      coalesce(v_artist->>'artist_name', 'Unnamed Artist'),
      v_artist->>'legal_name', v_artist->>'pronouns', v_artist->>'email',
      v_artist->>'phone', v_artist->>'city', v_artist->>'state', v_artist->>'country',
      v_artist->>'genre', v_artist->>'subgenre', v_artist->>'biography',
      v_artist->>'short_biography', v_artist->>'manager_name',
      v_artist->>'booking_contact', v_artist->>'publicist_contact',
      'artist_portal_submission', 'submitted'
    )
    returning id into v_artist_id;
  else
    update artists set
      artist_name = coalesce(nullif(v_artist->>'artist_name', ''), artist_name),
      legal_name = coalesce(nullif(v_artist->>'legal_name', ''), legal_name),
      pronouns = coalesce(nullif(v_artist->>'pronouns', ''), pronouns),
      email = coalesce(nullif(v_artist->>'email', ''), email),
      phone = coalesce(nullif(v_artist->>'phone', ''), phone),
      city = coalesce(nullif(v_artist->>'city', ''), city),
      state = coalesce(nullif(v_artist->>'state', ''), state),
      country = coalesce(nullif(v_artist->>'country', ''), country),
      genre = coalesce(nullif(v_artist->>'genre', ''), genre),
      subgenre = coalesce(nullif(v_artist->>'subgenre', ''), subgenre),
      biography = coalesce(nullif(v_artist->>'biography', ''), biography),
      short_biography = coalesce(nullif(v_artist->>'short_biography', ''), short_biography),
      management_contact = coalesce(nullif(v_artist->>'manager_name', ''), management_contact),
      booking_contact = coalesce(nullif(v_artist->>'booking_contact', ''), booking_contact),
      publicist_contact = coalesce(nullif(v_artist->>'publicist_contact', ''), publicist_contact),
      relationship_status = 'submitted'
    where id = v_artist_id;
  end if;

  -- 2) social links (upsert by platform)
  for v_link in select * from jsonb_array_elements(coalesce(p_payload->'social_links', '[]'::jsonb))
  loop
    if coalesce(v_link->>'url', v_link->>'handle', '') <> '' then
      insert into artist_social_links (artist_id, platform, handle, url)
      values (v_artist_id, v_link->>'platform', v_link->>'handle', v_link->>'url')
      on conflict (artist_id, platform) do update
        set handle = excluded.handle, url = excluded.url, updated_at = now();
    end if;
  end loop;

  -- 3) mark invitation completed
  if v_invitation.id is not null then
    update invitations set status = 'submitted', submitted_at = now()
      where id = v_invitation.id;
  end if;

  -- 4) create the song record
  insert into songs (
    artist_id, submission_id, title, version_label, duration_seconds,
    release_status, release_date, public_link, producer_name, featured_artists,
    songwriters, explicit, genre, mood, energy_level, song_summary, meaning,
    selection_reason, important_lyrics, performance_notes,
    clean_version_instructions, has_backing_vocals, mic_preference,
    needs_playback, live_vocals_over_track, special_technical_requirements
  ) values (
    v_artist_id, p_submission_id,
    coalesce(nullif(v_song->>'title', ''), 'Untitled Performance'),
    v_song->>'version_label',
    nullif(v_song->>'duration_seconds', '')::integer,
    v_song->>'release_status',
    nullif(v_song->>'release_date', '')::date,
    v_song->>'public_link', v_song->>'producer_name', v_song->>'featured_artists',
    v_song->>'songwriters',
    coalesce((v_song->>'explicit')::boolean, false),
    v_song->>'genre', v_song->>'mood', v_song->>'energy_level',
    v_song->>'song_summary', v_song->>'meaning', v_song->>'selection_reason',
    v_song->>'important_lyrics', v_song->>'performance_notes',
    v_song->>'clean_version_instructions',
    (v_song->>'has_backing_vocals')::boolean,
    v_song->>'mic_preference',
    (v_song->>'needs_playback')::boolean,
    (v_song->>'live_vocals_over_track')::boolean,
    v_song->>'special_technical_requirements'
  )
  returning id into v_song_id;

  -- 5) create the session draft
  insert into sessions (
    session_title, artist_id, song_title, song_id, session_type,
    production_stage, submission_source, artist_submission_id
  ) values (
    coalesce(v_artist->>'artist_name', 'Unnamed Artist') || ' — ' || coalesce(v_song->>'title', 'Untitled'),
    v_artist_id, v_song->>'title', v_song_id, 'studio_session',
    'submission_received', 'artist_portal', p_submission_id
  )
  returning id into v_session_id;

  insert into session_artists (session_id, artist_id, role)
  values (v_session_id, v_artist_id, 'featured')
  on conflict do nothing;

  -- attach any files already recorded against this submission to the artist
  update files set submission_id = p_submission_id where submission_id = p_submission_id;
  insert into artist_files (artist_id, submission_id, file_id, file_role)
  select v_artist_id, p_submission_id, f.id, f.purpose
  from files f
  where f.submission_id = p_submission_id
  on conflict (artist_id, file_id) do nothing;

  insert into song_files (song_id, file_id, file_role)
  select v_song_id, f.id, f.purpose
  from files f
  where f.submission_id = p_submission_id
    and f.purpose in ('performance_track', 'clean_version_track', 'instrumental', 'acapella', 'performance_track_only')
  on conflict do nothing;

  -- 6) standard deliverables checklist
  for v_deliverable in select * from jsonb_array_elements(coalesce(p_payload->'deliverables', '[]'::jsonb))
  loop
    insert into deliverables (session_id, platform, item_key, title, sort_order)
    values (
      v_session_id,
      (v_deliverable->>'platform')::content_platform,
      v_deliverable->>'item_key',
      v_deliverable->>'title',
      coalesce((v_deliverable->>'sort_order')::integer, 0)
    );
  end loop;

  -- 7) standard production task list
  for v_task in select * from jsonb_array_elements(coalesce(p_payload->'tasks', '[]'::jsonb))
  loop
    insert into tasks (title, category, priority, session_id, artist_id, submission_id, due_date)
    values (
      v_task->>'title', v_task->>'category',
      coalesce((v_task->>'priority')::task_priority, 'medium'),
      v_session_id, v_artist_id, p_submission_id,
      nullif(v_task->>'due_date', '')::date
    );
  end loop;

  -- 8) scheduling availability
  if v_availability <> '{}'::jsonb then
    insert into availability (
      submission_id, artist_id, session_id, preferred_dates, preferred_days_of_week,
      preferred_times, unavailable_dates, travel_limitations, transportation_method,
      parking_needs, accessibility_needs, guest_count, guest_names, wardrobe_changes,
      makeup_artist_attending, manager_attending, photographer_attending,
      dietary_restrictions, emergency_contact, special_accommodations, scheduling_notes
    ) values (
      p_submission_id, v_artist_id, v_session_id,
      coalesce((select array_agg((x)::date) from jsonb_array_elements_text(coalesce(v_availability->'preferred_dates', '[]'::jsonb)) x), '{}'),
      coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(v_availability->'preferred_days_of_week', '[]'::jsonb)) x), '{}'),
      v_availability->>'preferred_times',
      coalesce((select array_agg((x)::date) from jsonb_array_elements_text(coalesce(v_availability->'unavailable_dates', '[]'::jsonb)) x), '{}'),
      v_availability->>'travel_limitations', v_availability->>'transportation_method',
      v_availability->>'parking_needs', v_availability->>'accessibility_needs',
      nullif(v_availability->>'guest_count', '')::integer, v_availability->>'guest_names',
      nullif(v_availability->>'wardrobe_changes', '')::integer,
      (v_availability->>'makeup_artist_attending')::boolean,
      (v_availability->>'manager_attending')::boolean,
      (v_availability->>'photographer_attending')::boolean,
      v_availability->>'dietary_restrictions', v_availability->>'emergency_contact',
      v_availability->>'special_accommodations', v_availability->>'scheduling_notes'
    );
  end if;

  -- 9) upcoming releases / shows onto the content calendar
  for v_calendar_item in select * from jsonb_array_elements(coalesce(p_payload->'content_calendar', '[]'::jsonb))
  loop
    insert into content_calendar (title, item_type, starts_at, artist_id, session_id, notes)
    values (
      v_calendar_item->>'title', v_calendar_item->>'item_type',
      (v_calendar_item->>'starts_at')::timestamptz, v_artist_id, v_session_id,
      v_calendar_item->>'notes'
    );
  end loop;

  -- 10) finalize submission record
  update artist_submissions set
    artist_id = v_artist_id, session_id = v_session_id, status = 'submitted',
    review_status = 'new', submitted_at = now(), current_step = 'review'
  where id = p_submission_id;

  -- 11) activity log
  insert into activity_log (entity_type, entity_id, actor_type, action, description)
  values ('submission', p_submission_id, 'artist', 'submitted',
    coalesce(v_artist->>'artist_name', 'An artist') || ' submitted their Moshun Sessions portal.');

  insert into activity_log (entity_type, entity_id, actor_type, action, description)
  values ('session', v_session_id, 'system', 'created',
    'Session draft auto-created from artist submission.');

  -- 12) notify admins
  for v_member in select id from team_members
    where deleted_at is null and is_active and role in ('owner', 'admin', 'producer')
  loop
    insert into notifications (recipient_id, type, title, body, entity_type, entity_id)
    values (
      v_member.id, 'submission_received', 'New artist submission ready for review',
      coalesce(v_artist->>'artist_name', 'An artist') || ' just completed the Moshun Sessions portal.',
      'submission', p_submission_id
    );
  end loop;

  return query select v_artist_id, v_session_id, v_song_id, false;
end;
$$;
