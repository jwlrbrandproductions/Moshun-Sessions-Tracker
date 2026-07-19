import { z } from "zod";

export const ARTIST_TIERS = [
  "returning_artist",
  "new_prospect",
  "high_priority",
  "dream_artist",
  "featured_artist",
  "alumni",
] as const;

export const RELATIONSHIP_STATUSES = [
  "not_contacted",
  "contacted",
  "interested",
  "invited",
  "portal_opened",
  "form_started",
  "submitted",
  "under_review",
  "confirmed",
  "scheduled",
  "completed",
  "published",
  "declined",
  "follow_up_later",
] as const;

export const artistSchema = z.object({
  artist_name: z.string().min(1, "Artist name is required"),
  legal_name: z.string().optional().or(z.literal("")),
  pronouns: z.string().optional().or(z.literal("")),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  genre: z.string().optional().or(z.literal("")),
  subgenre: z.string().optional().or(z.literal("")),
  biography: z.string().optional().or(z.literal("")),
  short_biography: z.string().optional().or(z.literal("")),
  instagram: z.string().optional().or(z.literal("")),
  tiktok: z.string().optional().or(z.literal("")),
  youtube: z.string().optional().or(z.literal("")),
  spotify: z.string().optional().or(z.literal("")),
  apple_music: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  soundcloud: z.string().optional().or(z.literal("")),
  management_contact: z.string().optional().or(z.literal("")),
  booking_contact: z.string().optional().or(z.literal("")),
  publicist_contact: z.string().optional().or(z.literal("")),
  audience_size: z.coerce.number().int().nonnegative().optional().nullable(),
  average_engagement: z.coerce.number().nonnegative().optional().nullable(),
  priority_level: z.string().optional().or(z.literal("")),
  artist_tier: z.enum(ARTIST_TIERS),
  relationship_status: z.enum(RELATIONSHIP_STATUSES),
  tags: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  source_of_discovery: z.string().optional().or(z.literal("")),
  referral_source: z.string().optional().or(z.literal("")),
});

export type ArtistFormValues = z.infer<typeof artistSchema>;
