import { z } from "zod";

export const outreachSchema = z.object({
  artist_id: z.string().uuid("Select an artist"),
  contact_method: z.enum(["instagram_dm", "email", "text", "referral", "in_person", "management", "booking_agent"]),
  message_sent: z.string().optional().or(z.literal("")),
  follow_up_date: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type OutreachFormValues = z.infer<typeof outreachSchema>;
