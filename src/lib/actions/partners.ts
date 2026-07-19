"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { partnerSchema } from "@/lib/validations/partner";

export async function createPartnerAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = partnerSchema.parse(raw);

  const { error } = await supabase.from("partners").insert({
    ...parsed,
    follow_up_date: parsed.follow_up_date || null,
    created_by: member.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/partners");
}
