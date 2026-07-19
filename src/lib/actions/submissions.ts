"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireTeamMember } from "@/lib/auth";
import { logActivity } from "@/lib/actions/activity";
import type { ReviewStatus, ArtistStatusStage } from "@/lib/types/database";

export async function getSignedFileUrlAction(fileId: string) {
  await requireTeamMember();
  const supabase = await createClient();
  const { data: file } = await supabase.from("files").select("bucket, storage_path").eq("id", fileId).maybeSingle();
  if (!file) throw new Error("File not found.");

  const admin = createAdminClient();
  const { data, error } = await admin.storage.from(file.bucket).createSignedUrl(file.storage_path, 60 * 10);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function updateReviewStatusAction(submissionId: string, status: ReviewStatus, artistStatus?: ArtistStatusStage) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const update: Record<string, unknown> = { review_status: status };
  if (artistStatus) update.artist_status = artistStatus;
  if (status === "approved") update.approved_at = new Date().toISOString();
  if (status === "declined") update.declined_at = new Date().toISOString();

  const { data: submission, error } = await supabase
    .from("artist_submissions")
    .update(update)
    .eq("id", submissionId)
    .select("artist_id")
    .single();
  if (error) throw new Error(error.message);

  if (status === "approved" && submission?.artist_id) {
    await supabase.from("artists").update({ relationship_status: "confirmed" }).eq("id", submission.artist_id);
  }
  if (status === "declined" && submission?.artist_id) {
    await supabase.from("artists").update({ relationship_status: "declined" }).eq("id", submission.artist_id);
  }

  await logActivity({
    entityType: "submission",
    entityId: submissionId,
    actorType: "team_member",
    actorId: member.id,
    action: `review_${status}`,
    description: `${member.full_name} marked this submission as ${status.replace(/_/g, " ")}.`,
  });

  revalidatePath(`/admin/submissions/${submissionId}`);
  revalidatePath("/admin/submissions");
}

export async function assignReviewerAction(submissionId: string, reviewerId: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase
    .from("artist_submissions")
    .update({ assigned_reviewer_id: reviewerId || null, review_status: "under_review" })
    .eq("id", submissionId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "submission",
    entityId: submissionId,
    actorType: "team_member",
    actorId: member.id,
    action: "assigned",
    description: `${member.full_name} assigned a reviewer.`,
  });

  revalidatePath(`/admin/submissions/${submissionId}`);
}

export async function addSubmissionNoteAction(submissionId: string, body: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("notes").insert({
    entity_type: "submission",
    entity_id: submissionId,
    author_id: member.id,
    body,
    is_private: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/submissions/${submissionId}`);
}

export async function requestFileReplacementAction(fileId: string, notes: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { data: file, error } = await supabase
    .from("files")
    .update({ is_replacement_requested: true, replacement_notes: notes })
    .eq("id", fileId)
    .select("submission_id")
    .single();
  if (error) throw new Error(error.message);

  if (file?.submission_id) {
    await logActivity({
      entityType: "submission",
      entityId: file.submission_id,
      actorType: "team_member",
      actorId: member.id,
      action: "file_replacement_requested",
      description: `${member.full_name} requested a replacement file.`,
    });
    revalidatePath(`/admin/submissions`);
  }
}
