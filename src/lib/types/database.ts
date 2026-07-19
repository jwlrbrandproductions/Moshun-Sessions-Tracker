// Hand-written TypeScript types mirroring supabase/migrations/*.sql.
// If you change the schema, update this file (or regenerate with
// `supabase gen types typescript` once you have a live project and swap it in).

export type TeamRole = "owner" | "admin" | "producer" | "editor" | "social_media_manager" | "viewer";

export type ArtistTier = "returning_artist" | "new_prospect" | "high_priority" | "dream_artist" | "featured_artist" | "alumni";

export type RelationshipStatus =
  | "not_contacted" | "contacted" | "interested" | "invited" | "portal_opened" | "form_started"
  | "submitted" | "under_review" | "confirmed" | "scheduled" | "completed" | "published"
  | "declined" | "follow_up_later";

export type InvitationType = "returning_artist" | "new_artist" | "dream_artist" | "referral" | "event_alumni" | "private_invitation";

export type InvitationStatus = "draft" | "sent" | "opened" | "form_started" | "submitted" | "expired" | "revoked";

export type ContactMethod = "instagram_dm" | "email" | "text" | "referral" | "in_person" | "management" | "booking_agent";

export type SessionType =
  | "studio_session" | "street_performance" | "venue_edition" | "rooftop_edition" | "edge_edition"
  | "listening_session" | "live_event" | "interview_only";

export type ProductionStage =
  | "artist_identified" | "outreach_sent" | "artist_interested" | "invitation_sent" | "portal_opened"
  | "form_started" | "submission_received" | "submission_reviewed" | "artist_confirmed" | "date_scheduled"
  | "pre_production" | "filmed" | "footage_backed_up" | "intro_edited" | "performance_edited"
  | "interview_edited" | "color_graded" | "audio_mixed" | "internal_review" | "artist_review"
  | "content_copy_approved" | "scheduled_for_release" | "published" | "analytics_reviewed" | "archived";

export type ReviewStatus = "new" | "under_review" | "changes_requested" | "approved" | "declined" | "archived";

export type ContentStatus = "draft" | "needs_review" | "approved" | "scheduled" | "published" | "revision_requested";

export type ContentPlatform = "instagram" | "youtube" | "artist_delivery";

export type DeliverableStatus = "not_started" | "in_progress" | "in_review" | "approved" | "delivered" | "blocked";

export type PartnerType =
  | "venue" | "sponsor" | "vendor" | "media_partner" | "equipment_partner"
  | "beverage_partner" | "fashion_partner" | "community_partner";

export type PartnerStage = "prospect" | "contacted" | "negotiating" | "active" | "completed" | "declined";

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "done" | "blocked";

export type SubmissionStatus = "not_started" | "in_progress" | "submitted" | "under_review" | "changes_requested" | "approved" | "declined";

export type SubmissionSectionKey =
  | "welcome" | "terms" | "artist_info" | "social_links" | "song" | "uploads"
  | "cinematic" | "conversation" | "logistics" | "promo" | "deliverables" | "review";

export type FilePurpose =
  | "performance_track" | "clean_version_track" | "instrumental" | "performance_track_only" | "acapella"
  | "profile_image" | "press_photo" | "artwork" | "lyrics_document" | "epk" | "press_kit"
  | "reference_video" | "stage_plot" | "brand_assets" | "manager_approval" | "licensing_document" | "other";

export type NotificationType =
  | "invitation_opened" | "form_started" | "submission_received" | "file_missing" | "correction_submitted"
  | "artist_approved" | "shoot_date_selected" | "agreement_accepted" | "content_draft_generated"
  | "artist_review_completed" | "release_approaching" | "task_overdue";

export type ArtistStatusStage =
  | "submission_received" | "under_review" | "additional_info_requested" | "approved"
  | "scheduling_in_progress" | "shoot_scheduled" | "filmed" | "editing" | "artist_review"
  | "scheduled_for_release" | "published";

interface Timestamped {
  created_at: string;
  updated_at: string;
}

export interface TeamMember extends Timestamped {
  id: string;
  full_name: string;
  email: string;
  role: TeamRole;
  avatar_url: string | null;
  phone: string | null;
  is_active: boolean;
  deleted_at: string | null;
}

export interface Artist extends Timestamped {
  id: string;
  artist_name: string;
  legal_name: string | null;
  pronouns: string | null;
  profile_photo_url: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  genre: string | null;
  subgenre: string | null;
  biography: string | null;
  short_biography: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  spotify: string | null;
  apple_music: string | null;
  website: string | null;
  soundcloud: string | null;
  management_contact: string | null;
  booking_contact: string | null;
  publicist_contact: string | null;
  audience_size: number | null;
  average_engagement: number | null;
  priority_level: string | null;
  artist_tier: ArtistTier;
  relationship_status: RelationshipStatus;
  tags: string[];
  notes: string | null;
  date_added: string;
  source_of_discovery: string | null;
  referral_source: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export interface ArtistContact extends Timestamped {
  id: string;
  artist_id: string;
  contact_type: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  notes: string | null;
}

export interface ArtistSocialLink extends Timestamped {
  id: string;
  artist_id: string;
  platform: string;
  handle: string | null;
  url: string | null;
  followers: number | null;
}

export interface Session extends Timestamped {
  id: string;
  session_title: string;
  artist_id: string | null;
  song_title: string | null;
  song_id: string | null;
  session_type: SessionType;
  location: string | null;
  shoot_date: string | null;
  call_time: string | null;
  estimated_end_time: string | null;
  release_date: string | null;
  crew: string | null;
  equipment_needed: string | null;
  production_notes: string | null;
  production_stage: ProductionStage;
  sponsor_id: string | null;
  venue_partner_id: string | null;
  estimated_budget: number | null;
  actual_cost: number | null;
  submission_source: string | null;
  artist_submission_id: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export interface Invitation extends Timestamped {
  id: string;
  artist_id: string | null;
  email: string | null;
  phone: string | null;
  contact_method: ContactMethod | null;
  invitation_type: InvitationType;
  token: string;
  status: InvitationStatus;
  date_sent: string | null;
  expires_at: string | null;
  opened_at: string | null;
  first_opened_at: string | null;
  form_started_at: string | null;
  submitted_at: string | null;
  reminder_count: number;
  last_reminder_at: string | null;
  assigned_team_member_id: string | null;
  related_session_id: string | null;
  welcome_message: string | null;
  notes: string | null;
  revoked_at: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export interface ArtistSubmission extends Timestamped {
  id: string;
  artist_id: string | null;
  invitation_id: string | null;
  session_id: string | null;
  status: SubmissionStatus;
  review_status: ReviewStatus;
  assigned_reviewer_id: string | null;
  current_step: SubmissionSectionKey;
  reference_number: string;
  submitted_at: string | null;
  approved_at: string | null;
  declined_at: string | null;
  reopened_at: string | null;
  artist_status: ArtistStatusStage | null;
  submission_metadata: Record<string, unknown>;
  deleted_at: string | null;
}

export interface SubmissionSection extends Timestamped {
  id: string;
  submission_id: string;
  section_key: SubmissionSectionKey;
  status: "not_started" | "in_progress" | "completed";
  data: Record<string, unknown>;
  completed_at: string | null;
}

export interface SubmissionAnswer extends Timestamped {
  id: string;
  submission_id: string;
  section_id: string | null;
  field_key: string;
  field_label: string | null;
  value: string | null;
}

export interface AgreementSection {
  key: string;
  title: string;
  body: string;
  requires_acknowledgment: boolean;
}

export interface Agreement extends Timestamped {
  id: string;
  title: string;
  version: number;
  is_active: boolean;
  sections: AgreementSection[];
  legal_disclaimer: string;
  created_by: string | null;
}

export interface AgreementAcceptance {
  id: string;
  submission_id: string;
  agreement_id: string;
  agreement_version: number;
  full_legal_name: string;
  signature_text: string;
  signed_at: string;
  ip_address: string | null;
  user_agent: string | null;
  acknowledgments: Record<string, boolean>;
  consent_given: boolean;
  created_at: string;
}

export interface Song extends Timestamped {
  id: string;
  artist_id: string | null;
  submission_id: string | null;
  title: string;
  version_label: string | null;
  duration_seconds: number | null;
  release_status: string | null;
  release_date: string | null;
  public_link: string | null;
  producer_name: string | null;
  featured_artists: string | null;
  songwriters: string | null;
  explicit: boolean;
  genre: string | null;
  mood: string | null;
  energy_level: string | null;
  song_summary: string | null;
  meaning: string | null;
  selection_reason: string | null;
  important_lyrics: string | null;
  performance_notes: string | null;
  clean_version_instructions: string | null;
  has_backing_vocals: boolean | null;
  mic_preference: string | null;
  needs_playback: boolean | null;
  live_vocals_over_track: boolean | null;
  special_technical_requirements: string | null;
  deleted_at: string | null;
}

export interface FileRecord extends Timestamped {
  id: string;
  bucket: string;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
  purpose: FilePurpose;
  uploaded_by_artist: boolean;
  uploaded_by: string | null;
  submission_id: string | null;
  is_replacement_requested: boolean;
  replacement_notes: string | null;
  deleted_at: string | null;
}

export interface SongFile {
  id: string;
  song_id: string;
  file_id: string;
  file_role: FilePurpose;
  created_at: string;
}

export interface ArtistFile {
  id: string;
  artist_id: string;
  submission_id: string | null;
  file_id: string;
  file_role: FilePurpose;
  created_at: string;
}

export interface SessionArtist {
  id: string;
  session_id: string;
  artist_id: string;
  role: string;
  created_at: string;
}

export interface Availability extends Timestamped {
  id: string;
  submission_id: string | null;
  artist_id: string | null;
  session_id: string | null;
  preferred_dates: string[];
  preferred_days_of_week: string[];
  preferred_times: string | null;
  unavailable_dates: string[];
  travel_limitations: string | null;
  transportation_method: string | null;
  parking_needs: string | null;
  accessibility_needs: string | null;
  guest_count: number | null;
  guest_names: string | null;
  wardrobe_changes: number | null;
  makeup_artist_attending: boolean | null;
  manager_attending: boolean | null;
  photographer_attending: boolean | null;
  dietary_restrictions: string | null;
  emergency_contact: string | null;
  special_accommodations: string | null;
  scheduling_notes: string | null;
}

export interface InterviewQuestion extends Timestamped {
  id: string;
  template_name: string;
  question_text: string;
  sort_order: number;
  is_active: boolean;
}

export interface InterviewAnswer extends Timestamped {
  id: string;
  submission_id: string | null;
  session_id: string | null;
  question_id: string | null;
  question_text: string;
  answer_text: string | null;
}

export interface Partner extends Timestamped {
  id: string;
  partner_type: PartnerType;
  company: string;
  relationship_stage: PartnerStage;
  proposal: string | null;
  estimated_value: number | null;
  follow_up_date: string | null;
  deliverables: string | null;
  notes: string | null;
  past_collaborations: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export interface PartnerContact extends Timestamped {
  id: string;
  partner_id: string;
  name: string | null;
  role: string | null;
  email: string | null;
  phone: string | null;
}

export interface SessionPartner {
  id: string;
  session_id: string;
  partner_id: string;
  role: string | null;
  created_at: string;
}

export interface Deliverable extends Timestamped {
  id: string;
  session_id: string;
  platform: ContentPlatform;
  item_key: string;
  title: string;
  status: DeliverableStatus;
  due_date: string | null;
  assigned_to: string | null;
  file_id: string | null;
  artist_approval: boolean;
  internal_approval: boolean;
  notes: string | null;
  sort_order: number;
}

export interface OutreachTemplate extends Timestamped {
  id: string;
  name: string;
  contact_method: ContactMethod;
  subject: string | null;
  body: string;
}

export interface Outreach extends Timestamped {
  id: string;
  artist_id: string;
  contact_method: ContactMethod;
  date_contacted: string;
  message_sent: string | null;
  response: string | null;
  follow_up_date: string | null;
  follow_up_count: number;
  last_response_at: string | null;
  invitation_id: string | null;
  portal_completed: boolean;
  assigned_team_member_id: string | null;
  notes: string | null;
}

export interface ContentTemplate extends Timestamped {
  id: string;
  category: string;
  name: string;
  platform: ContentPlatform | null;
  tone: string | null;
  length: string | null;
  body: string;
  variables: string[];
  is_active: boolean;
  created_by: string | null;
}

export interface ContentItem extends Timestamped {
  id: string;
  session_id: string;
  platform: ContentPlatform;
  item_key: string;
  title: string;
  status: ContentStatus;
}

export interface GeneratedContent extends Timestamped {
  id: string;
  content_item_id: string;
  tone: string;
  length: string;
  generated_fields: Record<string, unknown>;
  current_fields: Record<string, unknown>;
  approved_fields: Record<string, unknown> | null;
  status: ContentStatus;
  generated_by: "template" | "ai";
  ai_provider: string | null;
  ai_model: string | null;
  tokens_used: number | null;
  generation_log: unknown[];
  edited_by: string | null;
  approved_by: string | null;
  generated_at: string;
  approved_at: string | null;
  notes: string | null;
}

export interface ContentVersion {
  id: string;
  generated_content_id: string;
  version_number: number;
  fields: Record<string, unknown>;
  edited_by: string | null;
  note: string | null;
  created_at: string;
}

export interface Task extends Timestamped {
  id: string;
  title: string;
  category: string | null;
  assigned_to: string | null;
  due_date: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string | null;
  artist_id: string | null;
  submission_id: string | null;
  session_id: string | null;
  deliverable_id: string | null;
  partner_id: string | null;
  content_item_id: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export interface Analytics extends Timestamped {
  id: string;
  content_item_id: string | null;
  deliverable_id: string | null;
  artist_id: string | null;
  session_id: string | null;
  platform: ContentPlatform;
  recorded_date: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  watch_time_seconds: number;
  avg_watch_duration_seconds: number;
  completion_rate: number | null;
  new_followers: number;
  profile_visits: number;
  link_clicks: number;
  subscribers_gained: number;
  collaboration_accepted: boolean | null;
  artist_reposted: boolean | null;
  entered_by: string | null;
}

export interface Note extends Timestamped {
  id: string;
  entity_type: string;
  entity_id: string;
  author_id: string | null;
  body: string;
  is_private: boolean;
  deleted_at: string | null;
}

export interface ActivityLogEntry {
  id: string;
  entity_type: string;
  entity_id: string;
  actor_type: "team_member" | "artist" | "system";
  actor_id: string | null;
  action: string;
  description: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ContentCalendarItem extends Timestamped {
  id: string;
  title: string;
  item_type: string;
  platform: ContentPlatform | null;
  starts_at: string;
  ends_at: string | null;
  artist_id: string | null;
  session_id: string | null;
  color: string | null;
  notes: string | null;
  created_by: string | null;
}

export interface Notification {
  id: string;
  recipient_id: string | null;
  type: NotificationType;
  title: string;
  body: string | null;
  entity_type: string | null;
  entity_id: string | null;
  read_at: string | null;
  created_at: string;
}

export interface AppSettings extends Timestamped {
  id: 1;
  brand: {
    name: string;
    logoUrl: string | null;
    primaryColor: string;
    socialLinks: Record<string, string>;
  };
  portal: {
    welcomeMessage: string;
    welcomeVideoUrl: string | null;
    estimatedCompletionMinutes: number;
  };
  uploads: {
    maxFileSizeMb: number;
    allowedAudioTypes: string[];
    allowedImageTypes: string[];
    allowedDocTypes: string[];
  };
  ai_provider: {
    provider: "none" | "anthropic" | "openai" | "custom";
    model: string | null;
  };
  default_credits: string | null;
}

type TableDef<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface FinalizeSubmissionResult {
  artist_id: string;
  session_id: string;
  song_id: string;
  already_finalized: boolean;
}

export interface Database {
  public: {
    Tables: {
      team_members: TableDef<TeamMember, Partial<TeamMember> & Pick<TeamMember, "id" | "full_name" | "email">>;
      artists: TableDef<Artist, Partial<Artist> & Pick<Artist, "artist_name">>;
      artist_contacts: TableDef<ArtistContact, Partial<ArtistContact> & Pick<ArtistContact, "artist_id" | "contact_type">>;
      artist_social_links: TableDef<ArtistSocialLink, Partial<ArtistSocialLink> & Pick<ArtistSocialLink, "artist_id" | "platform">>;
      sessions: TableDef<Session, Partial<Session> & Pick<Session, "session_title">>;
      invitations: TableDef<Invitation, Partial<Invitation>>;
      artist_submissions: TableDef<ArtistSubmission, Partial<ArtistSubmission>>;
      submission_sections: TableDef<SubmissionSection, Partial<SubmissionSection> & Pick<SubmissionSection, "submission_id" | "section_key">>;
      submission_answers: TableDef<SubmissionAnswer, Partial<SubmissionAnswer> & Pick<SubmissionAnswer, "submission_id" | "field_key">>;
      agreements: TableDef<Agreement, Partial<Agreement>>;
      agreement_acceptances: TableDef<AgreementAcceptance, Partial<AgreementAcceptance> & Pick<AgreementAcceptance, "submission_id" | "agreement_id" | "agreement_version" | "full_legal_name" | "signature_text">>;
      songs: TableDef<Song, Partial<Song> & Pick<Song, "title">>;
      files: TableDef<FileRecord, Partial<FileRecord> & Pick<FileRecord, "storage_path" | "file_name">>;
      song_files: TableDef<SongFile, Partial<SongFile> & Pick<SongFile, "song_id" | "file_id" | "file_role">>;
      artist_files: TableDef<ArtistFile, Partial<ArtistFile> & Pick<ArtistFile, "artist_id" | "file_id" | "file_role">>;
      session_artists: TableDef<SessionArtist, Partial<SessionArtist> & Pick<SessionArtist, "session_id" | "artist_id">>;
      availability: TableDef<Availability, Partial<Availability>>;
      interview_questions: TableDef<InterviewQuestion, Partial<InterviewQuestion> & Pick<InterviewQuestion, "question_text">>;
      interview_answers: TableDef<InterviewAnswer, Partial<InterviewAnswer> & Pick<InterviewAnswer, "question_text">>;
      partners: TableDef<Partner, Partial<Partner> & Pick<Partner, "company">>;
      partner_contacts: TableDef<PartnerContact, Partial<PartnerContact> & Pick<PartnerContact, "partner_id">>;
      session_partners: TableDef<SessionPartner, Partial<SessionPartner> & Pick<SessionPartner, "session_id" | "partner_id">>;
      deliverables: TableDef<Deliverable, Partial<Deliverable> & Pick<Deliverable, "session_id" | "platform" | "item_key" | "title">>;
      outreach_templates: TableDef<OutreachTemplate, Partial<OutreachTemplate> & Pick<OutreachTemplate, "name" | "body">>;
      outreach: TableDef<Outreach, Partial<Outreach> & Pick<Outreach, "artist_id">>;
      content_templates: TableDef<ContentTemplate, Partial<ContentTemplate> & Pick<ContentTemplate, "category" | "name" | "body">>;
      content_items: TableDef<ContentItem, Partial<ContentItem> & Pick<ContentItem, "session_id" | "platform" | "item_key" | "title">>;
      generated_content: TableDef<GeneratedContent, Partial<GeneratedContent> & Pick<GeneratedContent, "content_item_id">>;
      content_versions: TableDef<ContentVersion, Partial<ContentVersion> & Pick<ContentVersion, "generated_content_id" | "version_number">>;
      tasks: TableDef<Task, Partial<Task> & Pick<Task, "title">>;
      analytics: TableDef<Analytics, Partial<Analytics> & Pick<Analytics, "platform">>;
      notes: TableDef<Note, Partial<Note> & Pick<Note, "entity_type" | "entity_id" | "body">>;
      activity_log: TableDef<ActivityLogEntry, Partial<ActivityLogEntry> & Pick<ActivityLogEntry, "entity_type" | "entity_id" | "action">>;
      content_calendar: TableDef<ContentCalendarItem, Partial<ContentCalendarItem> & Pick<ContentCalendarItem, "title" | "item_type" | "starts_at">>;
      notifications: TableDef<Notification, Partial<Notification> & Pick<Notification, "type" | "title">>;
      app_settings: TableDef<AppSettings, Partial<AppSettings>>;
    };
    Views: Record<string, never>;
    Functions: {
      finalize_artist_submission: {
        Args: { p_submission_id: string; p_payload: Record<string, unknown> };
        Returns: FinalizeSubmissionResult[];
      };
    };
  };
}
