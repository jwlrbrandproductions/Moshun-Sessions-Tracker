"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { z } from "zod";

const analyticsSchema = z.object({
  artist_id: z.string().uuid().optional().or(z.literal("")),
  platform: z.enum(["instagram", "youtube", "artist_delivery"]),
  recorded_date: z.string().min(1),
  views: z.coerce.number().nonnegative().default(0),
  likes: z.coerce.number().nonnegative().default(0),
  comments: z.coerce.number().nonnegative().default(0),
  shares: z.coerce.number().nonnegative().default(0),
  new_followers: z.coerce.number().nonnegative().default(0),
});

export async function addAnalyticsEntryAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = analyticsSchema.parse(raw);

  const { error } = await supabase.from("analytics").insert({
    ...parsed,
    artist_id: parsed.artist_id || null,
    entered_by: member.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/analytics");
}
