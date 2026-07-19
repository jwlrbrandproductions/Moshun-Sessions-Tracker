"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { taskSchema } from "@/lib/validations/task";

export async function createTaskAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = taskSchema.parse(raw);

  const { error } = await supabase.from("tasks").insert({
    ...parsed,
    due_date: parsed.due_date || null,
    created_by: member.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/tasks");
}
