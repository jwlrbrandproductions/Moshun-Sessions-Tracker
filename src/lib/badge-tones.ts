import type {
  RelationshipStatus,
  ArtistTier,
  ReviewStatus,
  SubmissionStatus,
  ContentStatus,
  DeliverableStatus,
  TaskStatus,
  TaskPriority,
  ProductionStage,
  InvitationStatus,
} from "@/lib/types/database";

type Tone = "default" | "primary" | "success" | "warning" | "danger" | "info" | "muted";

export const relationshipStatusTone: Record<RelationshipStatus, Tone> = {
  not_contacted: "muted",
  contacted: "info",
  interested: "info",
  invited: "primary",
  portal_opened: "primary",
  form_started: "primary",
  submitted: "warning",
  under_review: "warning",
  confirmed: "success",
  scheduled: "success",
  completed: "success",
  published: "success",
  declined: "danger",
  follow_up_later: "muted",
};

export const invitationStatusTone: Record<InvitationStatus, Tone> = {
  draft: "muted",
  sent: "info",
  opened: "primary",
  form_started: "primary",
  submitted: "success",
  expired: "danger",
  revoked: "danger",
};

export const artistTierTone: Record<ArtistTier, Tone> = {
  returning_artist: "info",
  new_prospect: "muted",
  high_priority: "warning",
  dream_artist: "primary",
  featured_artist: "success",
  alumni: "info",
};

export const reviewStatusTone: Record<ReviewStatus, Tone> = {
  new: "info",
  under_review: "warning",
  changes_requested: "warning",
  approved: "success",
  declined: "danger",
  archived: "muted",
};

export const submissionStatusTone: Record<SubmissionStatus, Tone> = {
  not_started: "muted",
  in_progress: "info",
  submitted: "warning",
  under_review: "warning",
  changes_requested: "warning",
  approved: "success",
  declined: "danger",
};

export const contentStatusTone: Record<ContentStatus, Tone> = {
  draft: "muted",
  needs_review: "warning",
  approved: "success",
  scheduled: "info",
  published: "success",
  revision_requested: "danger",
};

export const deliverableStatusTone: Record<DeliverableStatus, Tone> = {
  not_started: "muted",
  in_progress: "info",
  in_review: "warning",
  approved: "success",
  delivered: "success",
  blocked: "danger",
};

export const taskStatusTone: Record<TaskStatus, Tone> = {
  todo: "muted",
  in_progress: "info",
  done: "success",
  blocked: "danger",
};

export const taskPriorityTone: Record<TaskPriority, Tone> = {
  low: "muted",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export const productionStageTone: Record<ProductionStage, Tone> = {
  artist_identified: "muted",
  outreach_sent: "muted",
  artist_interested: "info",
  invitation_sent: "info",
  portal_opened: "info",
  form_started: "info",
  submission_received: "warning",
  submission_reviewed: "warning",
  artist_confirmed: "primary",
  date_scheduled: "primary",
  pre_production: "primary",
  filmed: "primary",
  footage_backed_up: "primary",
  intro_edited: "primary",
  performance_edited: "primary",
  interview_edited: "primary",
  color_graded: "primary",
  audio_mixed: "primary",
  internal_review: "warning",
  artist_review: "warning",
  content_copy_approved: "success",
  scheduled_for_release: "success",
  published: "success",
  analytics_reviewed: "success",
  archived: "muted",
};
