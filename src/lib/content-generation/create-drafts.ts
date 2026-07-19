import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";
import type { GenerationContext } from "./types";
import { generateInstagramDraft, generateYoutubeDraft } from "./provider";

const INSTAGRAM_ITEMS: { key: "cinematic_intro" | "performance" | "conversation"; title: string }[] = [
  { key: "cinematic_intro", title: "Instagram — Cinematic Introduction" },
  { key: "performance", title: "Instagram — Performance Post" },
  { key: "conversation", title: "Instagram — Moshun Conversation" },
];

/**
 * Creates the standard set of Instagram + YouTube content drafts for a
 * freshly finalized session. Called right after `finalize_artist_submission`
 * so a producer opens the submission and already has editable drafts
 * waiting for review -- nothing here auto-publishes anything.
 */
export async function createContentDraftsForSession(
  supabase: SupabaseClient<Database>,
  sessionId: string,
  ctx: GenerationContext
) {
  for (const item of INSTAGRAM_ITEMS) {
    const { data: contentItem, error: itemError } = await supabase
      .from("content_items")
      .insert({ session_id: sessionId, platform: "instagram", item_key: item.key, title: item.title, status: "needs_review" })
      .select("id")
      .single();
    if (itemError || !contentItem) continue;

    const result = await generateInstagramDraft(ctx, item.key, "cinematic", "medium");
    await supabase.from("generated_content").insert({
      content_item_id: contentItem.id,
      tone: "cinematic",
      length: "medium",
      generated_fields: result.fields,
      current_fields: result.fields,
      status: "needs_review",
      generated_by: result.generatedBy,
      ai_provider: result.aiProvider,
      ai_model: result.aiModel,
      tokens_used: result.tokensUsed,
      generation_log: result.log,
    });
  }

  const { data: ytItem, error: ytError } = await supabase
    .from("content_items")
    .insert({ session_id: sessionId, platform: "youtube", item_key: "full_episode", title: "YouTube — Full Episode", status: "draft" })
    .select("id")
    .single();

  if (!ytError && ytItem) {
    const result = await generateYoutubeDraft(ctx);
    await supabase.from("generated_content").insert({
      content_item_id: ytItem.id,
      tone: "cinematic",
      length: "medium",
      generated_fields: result.fields,
      current_fields: result.fields,
      status: "draft",
      generated_by: result.generatedBy,
      ai_provider: result.aiProvider,
      ai_model: result.aiModel,
      tokens_used: result.tokensUsed,
      generation_log: result.log,
    });
  }

  await supabase.from("activity_log").insert({
    entity_type: "session",
    entity_id: sessionId,
    actor_type: "system",
    action: "content_drafted",
    description: "Draft Instagram and YouTube copy generated for admin review.",
  });

  for (const member of await supabase
    .from("team_members")
    .select("id")
    .is("deleted_at", null)
    .eq("is_active", true)
    .in("role", ["owner", "admin", "social_media_manager"])
    .then((r) => r.data ?? [])) {
    await supabase.from("notifications").insert({
      recipient_id: member.id,
      type: "content_draft_generated",
      title: "New content drafts ready for review",
      body: "Instagram and YouTube drafts were generated for a new session.",
      entity_type: "session",
      entity_id: sessionId,
    });
  }
}
