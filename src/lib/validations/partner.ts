import { z } from "zod";

export const PARTNER_TYPES = [
  "venue", "sponsor", "vendor", "media_partner", "equipment_partner",
  "beverage_partner", "fashion_partner", "community_partner",
] as const;

export const PARTNER_STAGES = ["prospect", "contacted", "negotiating", "active", "completed", "declined"] as const;

export const partnerSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  partner_type: z.enum(PARTNER_TYPES),
  relationship_stage: z.enum(PARTNER_STAGES),
  proposal: z.string().optional().or(z.literal("")),
  estimated_value: z.coerce.number().nonnegative().optional().nullable(),
  follow_up_date: z.string().optional().or(z.literal("")),
  deliverables: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type PartnerFormValues = z.infer<typeof partnerSchema>;
