"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { sessionSchema } from "@/lib/validations/session";
import { logActivity } from "@/lib/actions/activity";

export async function createSessionAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = sessionSchema.parse(raw);

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      ...parsed,
      artist_id: parsed.artist_id || null,
      shoot_date: parsed.shoot_date || null,
      release_date: parsed.release_date || null,
      call_time: parsed.call_time || null,
      estimated_end_time: parsed.estimated_end_time || null,
      created_by: member.id,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "session",
    entityId: data.id,
    actorType: "team_member",
    actorId: member.id,
    action: "created",
    description: `${member.full_name} created session "${parsed.session_title}".`,
  });

  revalidatePath("/admin/sessions");
  redirect(`/admin/sessions/${data.id}`);
}

export async function updateSessionStageAction(sessionId: string, stage: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("sessions").update({ production_stage: stage }).eq("id", sessionId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "session",
    entityId: sessionId,
    actorType: "team_member",
    actorId: member.id,
    action: "stage_changed",
    description: `${member.full_name} moved this session to ${stage.replace(/_/g, " ")}.`,
  });

  revalidatePath("/admin/sessions");
  revalidatePath(`/admin/sessions/${sessionId}`);
}

export async function updateDeliverableStatusAction(deliverableId: string, status: string) {
  await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("deliverables").update({ status }).eq("id", deliverableId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/sessions");
}

export async function updateTaskStatusAction(taskId: string, status: string) {
  await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update({ status }).eq("id", taskId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/sessions");
}
