import { z } from "zod";

export const SESSION_TYPES = [
  "studio_session", "street_performance", "venue_edition", "rooftop_edition",
  "edge_edition", "listening_session", "live_event", "interview_only",
] as const;

export const PRODUCTION_STAGES = [
  "artist_identified", "outreach_sent", "artist_interested", "invitation_sent", "portal_opened",
  "form_started", "submission_received", "submission_reviewed", "artist_confirmed", "date_scheduled",
  "pre_production", "filmed", "footage_backed_up", "intro_edited", "performance_edited",
  "interview_edited", "color_graded", "audio_mixed", "internal_review", "artist_review",
  "content_copy_approved", "scheduled_for_release", "published", "analytics_reviewed", "archived",
] as const;

export const sessionSchema = z.object({
  session_title: z.string().min(1, "Session title is required"),
  artist_id: z.string().uuid().optional().or(z.literal("")),
  song_title: z.string().optional().or(z.literal("")),
  session_type: z.enum(SESSION_TYPES),
  location: z.string().optional().or(z.literal("")),
  shoot_date: z.string().optional().or(z.literal("")),
  call_time: z.string().optional().or(z.literal("")),
  estimated_end_time: z.string().optional().or(z.literal("")),
  release_date: z.string().optional().or(z.literal("")),
  crew: z.string().optional().or(z.literal("")),
  equipment_needed: z.string().optional().or(z.literal("")),
  production_notes: z.string().optional().or(z.literal("")),
  production_stage: z.enum(PRODUCTION_STAGES),
  estimated_budget: z.coerce.number().nonnegative().optional().nullable(),
  actual_cost: z.coerce.number().nonnegative().optional().nullable(),
});

export type SessionFormValues = z.infer<typeof sessionSchema>;
