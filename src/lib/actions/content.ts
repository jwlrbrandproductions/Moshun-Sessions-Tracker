"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { logActivity } from "@/lib/actions/activity";
import { generateInstagramDraft, generateYoutubeDraft } from "@/lib/content-generation/provider";
import type { GenerationContext } from "@/lib/content-generation/types";
import type { CaptionTone, CaptionLength } from "@/lib/content-generation/types";
import type { ContentStatus } from "@/lib/types/database";

export async function updateContentFieldsAction(generatedContentId: string, fields: Record<string, unknown>) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("generated_content")
    .select("current_fields")
    .eq("id", generatedContentId)
    .maybeSingle();

  const { count: versionCount } = await supabase
    .from("content_versions")
    .select("id", { count: "exact", head: true })
    .eq("generated_content_id", generatedContentId);

  await supabase.from("content_versions").insert({
    generated_content_id: generatedContentId,
    version_number: (versionCount ?? 0) + 1,
    fields: current?.current_fields ?? {},
    edited_by: member.id,
  });

  const { error } = await supabase
    .from("generated_content")
    .update({ current_fields: fields, edited_by: member.id, status: "needs_review" })
    .eq("id", generatedContentId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/content");
  revalidatePath("/admin/submissions");
}

export async function approveContentAction(generatedContentId: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("generated_content")
    .select("current_fields")
    .eq("id", generatedContentId)
    .maybeSingle();

  const { error } = await supabase
    .from("generated_content")
    .update({
      status: "approved",
      approved_fields: current?.current_fields ?? {},
      approved_by: member.id,
      approved_at: new Date().toISOString(),
    })
    .eq("id", generatedContentId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "generated_content",
    entityId: generatedContentId,
    actorType: "team_member",
    actorId: member.id,
    action: "approved",
    description: `${member.full_name} approved this content draft.`,
  });

  revalidatePath("/admin/content");
  revalidatePath("/admin/submissions");
}

export async function setContentStatusAction(generatedContentId: string, status: ContentStatus) {
  await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("generated_content").update({ status }).eq("id", generatedContentId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/content");
}

export async function regenerateContentAction(
  generatedContentId: string,
  ctx: GenerationContext,
  platform: "instagram" | "youtube",
  itemKey: string,
  tone: CaptionTone,
  length: CaptionLength
) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const result =
    platform === "instagram"
      ? await generateInstagramDraft(ctx, itemKey as "performance", tone, length)
      : await generateYoutubeDraft(ctx);

  const { error } = await supabase
    .from("generated_content")
    .update({
      tone,
      length,
      generated_fields: result.fields,
      current_fields: result.fields,
      status: "needs_review",
      generated_by: result.generatedBy,
      ai_provider: result.aiProvider,
      ai_model: result.aiModel,
      tokens_used: result.tokensUsed,
      generation_log: result.log,
      generated_at: new Date().toISOString(),
      edited_by: member.id,
    })
    .eq("id", generatedContentId);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/content");
  revalidatePath("/admin/submissions");
}
