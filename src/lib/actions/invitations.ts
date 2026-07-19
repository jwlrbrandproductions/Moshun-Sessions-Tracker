"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { invitationSchema } from "@/lib/validations/invitation";
import { logActivity } from "@/lib/actions/activity";

export async function createInvitationAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const raw = Object.fromEntries(formData.entries());
  const parsed = invitationSchema.parse(raw);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + parsed.expires_in_days);

  const { data, error } = await supabase
    .from("invitations")
    .insert({
      artist_id: parsed.artist_id || null,
      email: parsed.email || null,
      phone: parsed.phone || null,
      contact_method: parsed.contact_method,
      invitation_type: parsed.invitation_type,
      welcome_message: parsed.welcome_message || null,
      notes: parsed.notes || null,
      status: "draft",
      expires_at: expiresAt.toISOString(),
      assigned_team_member_id: member.id,
      created_by: member.id,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "invitation",
    entityId: data.id,
    actorType: "team_member",
    actorId: member.id,
    action: "created",
    description: `${member.full_name} created a new invitation.`,
  });

  revalidatePath("/admin/invitations");
  redirect(`/admin/invitations`);
}

export async function markInvitationSentAction(invitationId: string, channel: "email" | "instagram_dm" | "text") {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const { data: invitation, error } = await supabase
    .from("invitations")
    .update({ status: "sent", date_sent: new Date().toISOString(), contact_method: channel })
    .eq("id", invitationId)
    .select("artist_id")
    .single();

  if (error) throw new Error(error.message);

  if (invitation?.artist_id) {
    await supabase.from("artists").update({ relationship_status: "invited" }).eq("id", invitation.artist_id);
  }

  await logActivity({
    entityType: "invitation",
    entityId: invitationId,
    actorType: "team_member",
    actorId: member.id,
    action: "sent",
    description: `${member.full_name} marked this invitation as sent via ${channel.replace("_", " ")}.`,
  });

  revalidatePath("/admin/invitations");
}

export async function resendInvitationAction(invitationId: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const { data: invitation } = await supabase
    .from("invitations")
    .select("reminder_count")
    .eq("id", invitationId)
    .single();

  const { error } = await supabase
    .from("invitations")
    .update({
      reminder_count: (invitation?.reminder_count ?? 0) + 1,
      last_reminder_at: new Date().toISOString(),
    })
    .eq("id", invitationId);

  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "invitation",
    entityId: invitationId,
    actorType: "team_member",
    actorId: member.id,
    action: "reminder_sent",
    description: `${member.full_name} sent a reminder.`,
  });

  revalidatePath("/admin/invitations");
}

export async function revokeInvitationAction(invitationId: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase
    .from("invitations")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("id", invitationId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "invitation",
    entityId: invitationId,
    actorType: "team_member",
    actorId: member.id,
    action: "revoked",
    description: `${member.full_name} revoked this invitation link.`,
  });

  revalidatePath("/admin/invitations");
}

export async function extendInvitationAction(invitationId: string, days: number) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const { data: invitation } = await supabase
    .from("invitations")
    .select("expires_at")
    .eq("id", invitationId)
    .single();

  const base = invitation?.expires_at ? new Date(invitation.expires_at) : new Date();
  base.setDate(base.getDate() + days);

  const { error } = await supabase
    .from("invitations")
    .update({ expires_at: base.toISOString(), status: "sent" })
    .eq("id", invitationId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "invitation",
    entityId: invitationId,
    actorType: "team_member",
    actorId: member.id,
    action: "extended",
    description: `${member.full_name} extended the expiration by ${days} days.`,
  });

  revalidatePath("/admin/invitations");
}
