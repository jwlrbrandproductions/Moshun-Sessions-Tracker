import { z } from "zod";

const opt = () => z.string().optional().or(z.literal(""));
const optBool = () => z.boolean().optional();

// ---------------------------------------------------------------------------
// Step 1: Welcome
// ---------------------------------------------------------------------------
export const welcomeSchema = z.object({
  reviewed_process: z.boolean().refine((v) => v === true, "Please confirm you've reviewed the process to continue."),
});

// ---------------------------------------------------------------------------
// Step 2: Terms & Expectations
// ---------------------------------------------------------------------------
export const termsSchema = z.object({
  acknowledgments: z.record(z.string(), z.boolean()).refine(
    (obj) => Object.values(obj).every(Boolean),
    "Please acknowledge every required term to continue."
  ),
  full_legal_name: z.string().min(2, "Enter your full legal name"),
  signature_text: z.string().min(2, "Type your name as your electronic signature"),
  consent_given: z.boolean().refine((v) => v === true, "Consent is required to continue."),
});

// ---------------------------------------------------------------------------
// Step 3: Artist Information + Social Links
// ---------------------------------------------------------------------------
export const artistInfoSchema = z.object({
  artist_name: z.string().min(1, "Artist name is required"),
  legal_name: opt(),
  pronouns: opt(),
  email: z.string().email("Enter a valid email"),
  phone: opt(),
  city: opt(),
  state: opt(),
  country: opt(),
  genre: opt(),
  subgenre: opt(),
  short_biography: opt(),
  biography: opt(),
  sound_description: opt(),
  primary_influences: opt(),
  career_highlights: opt(),
  current_goals: opt(),
  upcoming_releases: opt(),
  upcoming_performances: opt(),
  management_status: opt(),
  manager_name: opt(),
  manager_email: opt(),
  booking_contact: opt(),
  publicist_contact: opt(),
  preferred_contact_method: opt(),
});

export const socialLinksSchema = z.object({
  instagram: opt(),
  tiktok: opt(),
  youtube: opt(),
  spotify: opt(),
  apple_music: opt(),
  soundcloud: opt(),
  website: opt(),
  other_links: opt(),
});

// ---------------------------------------------------------------------------
// Step 4: Performance Song + Uploads
// ---------------------------------------------------------------------------
export const songSchema = z.object({
  title: z.string().min(1, "Song title is required"),
  version_label: opt(),
  duration_seconds: z.coerce.number().int().nonnegative().optional(),
  release_status: opt(),
  release_date: opt(),
  public_link: opt(),
  producer_name: opt(),
  featured_artists: opt(),
  songwriters: opt(),
  explicit: optBool(),
  genre: opt(),
  mood: opt(),
  energy_level: opt(),
  song_summary: opt(),
  meaning: opt(),
  selection_reason: opt(),
  important_lyrics: opt(),
  performance_notes: opt(),
  clean_version_instructions: opt(),
  has_backing_vocals: optBool(),
  mic_preference: opt(),
  needs_playback: optBool(),
  live_vocals_over_track: optBool(),
  special_technical_requirements: opt(),
});

export const uploadsSchema = z.object({
  performance_track_file_id: z.string().uuid("Upload your performance track to continue"),
  clean_version_file_id: opt(),
  profile_image_file_id: z.string().uuid("Upload a profile photo or press photo to continue"),
  instrumental_file_id: opt(),
  performance_track_only_file_id: opt(),
  acapella_file_id: opt(),
  lyrics_document_file_id: opt(),
  epk_file_id: opt(),
  press_kit_file_id: opt(),
  artwork_file_id: opt(),
  additional_press_photos: z.array(z.string().uuid()).optional(),
  reference_video_file_id: opt(),
  stage_plot_file_id: opt(),
  brand_assets_file_id: opt(),
  manager_approval_file_id: opt(),
  licensing_document_file_id: opt(),
});

// ---------------------------------------------------------------------------
// Step 5: Cinematic Intro
// ---------------------------------------------------------------------------
export const cinematicSchema = z.object({
  introduction_style: opt(),
  name_pronunciation: opt(),
  three_words: opt(),
  personal_style: opt(),
  visual_aesthetic: opt(),
  favorite_colors: opt(),
  preferred_locations: opt(),
  meaningful_objects: opt(),
  hobbies_interests: opt(),
  neighborhood_connection: opt(),
  desired_audience_feeling: opt(),
  visual_concepts: opt(),
  wardrobe_ideas: opt(),
  open_to_creative_direction: optBool(),
  visual_restrictions: opt(),
});

// ---------------------------------------------------------------------------
// Step 6: Moshun Conversation (dynamic Q&A, keyed by question id)
// ---------------------------------------------------------------------------
export const conversationSchema = z.object({
  answers: z.record(z.string(), z.string()),
  topics_to_avoid: opt(),
  topics_to_cover: opt(),
});

// ---------------------------------------------------------------------------
// Step 7: Logistics & Availability
// ---------------------------------------------------------------------------
export const logisticsSchema = z.object({
  preferred_dates: z.array(z.string()).optional(),
  preferred_days_of_week: z.array(z.string()).optional(),
  preferred_times: opt(),
  unavailable_dates: z.array(z.string()).optional(),
  travel_limitations: opt(),
  transportation_method: opt(),
  parking_needs: opt(),
  accessibility_needs: opt(),
  guest_count: z.coerce.number().int().nonnegative().optional(),
  guest_names: opt(),
  wardrobe_changes: z.coerce.number().int().nonnegative().optional(),
  makeup_artist_attending: optBool(),
  manager_attending: optBool(),
  photographer_attending: optBool(),
  dietary_restrictions: opt(),
  emergency_contact: opt(),
  special_accommodations: opt(),
  scheduling_notes: opt(),
});

// ---------------------------------------------------------------------------
// Step 8: Promotional Info
// ---------------------------------------------------------------------------
export const promoSchema = z.object({
  current_release: opt(),
  upcoming_release_date: opt(),
  call_to_action: opt(),
  streaming_link: opt(),
  presave_link: opt(),
  merch_link: opt(),
  upcoming_show_info: opt(),
  ticket_link: opt(),
  mailing_list_link: opt(),
  common_hashtags: opt(),
  fan_community_name: opt(),
  handles_to_tag: opt(),
  collaborator_accounts: opt(),
  management_label_accounts: opt(),
  sponsor_restrictions: opt(),
  brand_conflicts: opt(),
  required_credits: opt(),
});

// ---------------------------------------------------------------------------
// Step 9: Deliverables acknowledgment
// ---------------------------------------------------------------------------
export const deliverablesSchema = z.object({
  acknowledged: z.boolean().refine((v) => v === true, "Please acknowledge the deliverables and responsibilities to continue."),
});

// ---------------------------------------------------------------------------
// Step 10: Final review
// ---------------------------------------------------------------------------
export const reviewSchema = z.object({
  confirmed_name_spelling: z.boolean().refine((v) => v === true),
  confirmed_song_title: z.boolean().refine((v) => v === true),
  confirmed_socials: z.boolean().refine((v) => v === true),
  confirmed_credits: z.boolean().refine((v) => v === true),
});

export const portalFormSchema = z.object({
  welcome: welcomeSchema,
  terms: termsSchema,
  artist_info: artistInfoSchema,
  social_links: socialLinksSchema,
  song: songSchema,
  uploads: uploadsSchema,
  cinematic: cinematicSchema,
  conversation: conversationSchema,
  logistics: logisticsSchema,
  promo: promoSchema,
  deliverables: deliverablesSchema,
  review: reviewSchema,
});

export type PortalFormValues = z.infer<typeof portalFormSchema>;
export type SectionKey = keyof PortalFormValues;
