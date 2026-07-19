import { z } from "zod";

export const INVITATION_TYPES = [
  "returning_artist",
  "new_artist",
  "dream_artist",
  "referral",
  "event_alumni",
  "private_invitation",
] as const;

export const CONTACT_METHODS = [
  "instagram_dm",
  "email",
  "text",
  "referral",
  "in_person",
  "management",
  "booking_agent",
] as const;

export const invitationSchema = z.object({
  artist_id: z.string().uuid().optional().or(z.literal("")),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  contact_method: z.enum(CONTACT_METHODS).optional(),
  invitation_type: z.enum(INVITATION_TYPES),
  welcome_message: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  expires_in_days: z.coerce.number().int().min(1).max(180).default(30),
});

export type InvitationFormValues = z.infer<typeof invitationSchema>;
