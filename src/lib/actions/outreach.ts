"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { outreachSchema } from "@/lib/validations/outreach";
import { logActivity } from "@/lib/actions/activity";

export async function createOutreachAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = outreachSchema.parse(raw);

  const { error } = await supabase.from("outreach").insert({
    ...parsed,
    follow_up_date: parsed.follow_up_date || null,
    assigned_team_member_id: member.id,
  });
  if (error) throw new Error(error.message);

  await supabase.from("artists").update({ relationship_status: "contacted" }).eq("id", parsed.artist_id).eq("relationship_status", "not_contacted");

  await logActivity({
    entityType: "artist",
    entityId: parsed.artist_id,
    actorType: "team_member",
    actorId: member.id,
    action: "outreach_logged",
    description: `${member.full_name} logged outreach via ${parsed.contact_method.replace("_", " ")}.`,
  });

  revalidatePath("/admin/outreach");
}
