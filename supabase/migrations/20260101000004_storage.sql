-- Moshun Sessions Tracker & Artist Portal
-- Migration 4: storage bucket
-- ---------------------------------------------------------------------------
-- A single private bucket holds every portal upload (performance tracks,
-- press photos, EPKs, etc). Nothing in the app reads or writes this bucket
-- with the anon key -- the public artist portal uploads through a
-- server-side route handler using the service role key (see
-- src/app/api/portal/upload/route.ts), and the admin dashboard reads files
-- through short-lived signed URLs generated server-side. Because every
-- access path already uses the service role (which bypasses RLS), no
-- storage.objects policies are required; none are created here.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values ('moshun-uploads', 'moshun-uploads', false, 314572800) -- 300 MB
on conflict (id) do nothing;
