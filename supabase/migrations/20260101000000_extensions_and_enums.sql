-- Moshun Sessions Tracker & Artist Portal
-- Migration 0: extensions + enum types
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto;

-- Team member roles (admin side authorization)
create type team_role as enum (
  'owner', 'admin', 'producer', 'editor', 'social_media_manager', 'viewer'
);

-- Artist classification
create type artist_tier as enum (
  'returning_artist', 'new_prospect', 'high_priority', 'dream_artist', 'featured_artist', 'alumni'
);

create type relationship_status as enum (
  'not_contacted', 'contacted', 'interested', 'invited', 'portal_opened', 'form_started',
  'submitted', 'under_review', 'confirmed', 'scheduled', 'completed', 'published',
  'declined', 'follow_up_later'
);

create type invitation_type as enum (
  'returning_artist', 'new_artist', 'dream_artist', 'referral', 'event_alumni', 'private_invitation'
);

create type invitation_status as enum (
  'draft', 'sent', 'opened', 'form_started', 'submitted', 'expired', 'revoked'
);

create type contact_method as enum (
  'instagram_dm', 'email', 'text', 'referral', 'in_person', 'management', 'booking_agent'
);

create type session_type as enum (
  'studio_session', 'street_performance', 'venue_edition', 'rooftop_edition', 'edge_edition',
  'listening_session', 'live_event', 'interview_only'
);

create type production_stage as enum (
  'artist_identified', 'outreach_sent', 'artist_interested', 'invitation_sent', 'portal_opened',
  'form_started', 'submission_received', 'submission_reviewed', 'artist_confirmed', 'date_scheduled',
  'pre_production', 'filmed', 'footage_backed_up', 'intro_edited', 'performance_edited',
  'interview_edited', 'color_graded', 'audio_mixed', 'internal_review', 'artist_review',
  'content_copy_approved', 'scheduled_for_release', 'published', 'analytics_reviewed', 'archived'
);

create type review_status as enum (
  'new', 'under_review', 'changes_requested', 'approved', 'declined', 'archived'
);

create type content_status as enum (
  'draft', 'needs_review', 'approved', 'scheduled', 'published', 'revision_requested'
);

create type content_platform as enum ('instagram', 'youtube', 'artist_delivery');

create type deliverable_status as enum (
  'not_started', 'in_progress', 'in_review', 'approved', 'delivered', 'blocked'
);

create type partner_type as enum (
  'venue', 'sponsor', 'vendor', 'media_partner', 'equipment_partner',
  'beverage_partner', 'fashion_partner', 'community_partner'
);

create type partner_stage as enum (
  'prospect', 'contacted', 'negotiating', 'active', 'completed', 'declined'
);

create type task_priority as enum ('low', 'medium', 'high', 'urgent');
create type task_status as enum ('todo', 'in_progress', 'done', 'blocked');

create type submission_status as enum (
  'not_started', 'in_progress', 'submitted', 'under_review', 'changes_requested',
  'approved', 'declined'
);

create type submission_section_key as enum (
  'welcome', 'terms', 'artist_info', 'social_links', 'song', 'uploads',
  'cinematic', 'conversation', 'logistics', 'promo', 'deliverables', 'review'
);

create type file_purpose as enum (
  'performance_track', 'clean_version_track', 'instrumental', 'performance_track_only', 'acapella',
  'profile_image', 'press_photo', 'artwork', 'lyrics_document', 'epk', 'press_kit',
  'reference_video', 'stage_plot', 'brand_assets', 'manager_approval', 'licensing_document', 'other'
);

create type notification_type as enum (
  'invitation_opened', 'form_started', 'submission_received', 'file_missing', 'correction_submitted',
  'artist_approved', 'shoot_date_selected', 'agreement_accepted', 'content_draft_generated',
  'artist_review_completed', 'release_approaching', 'task_overdue'
);

create type artist_status_stage as enum (
  'submission_received', 'under_review', 'additional_info_requested', 'approved',
  'scheduling_in_progress', 'shoot_scheduled', 'filmed', 'editing', 'artist_review',
  'scheduled_for_release', 'published'
);
