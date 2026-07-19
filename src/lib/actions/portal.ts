"use server";

import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadInvitationByToken, PortalAccessError } from "@/lib/portal-auth";
import type { SectionKey } from "@/lib/validations/portal";
import { buildGenerationContext } from "@/lib/content-generation/build-context";
import { createContentDraftsForSession } from "@/lib/content-generation/create-drafts";
import type { ArtistSubmission } from "@/lib/types/database";

export async function getPortalContext(token: string) {
  const supabase = createAdminClient();
  const invitation = await loadInvitationByToken(token);

  let artist = null;
  if (invitation.artist_id) {
    const { data } = await supabase.from("artists").select("*").eq("id", invitation.artist_id).maybeSingle();
    artist = data;
  }

  let { data: submission } = await supabase
    .from("artist_submissions")
    .select("*")
    .eq("invitation_id", invitation.id)
    .maybeSingle();

  if (!submission) {
    const { data: created, error } = await supabase
      .from("artist_submissions")
      .insert({ artist_id: invitation.artist_id, invitation_id: invitation.id, status: "not_started" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    submission = created;
  }

  const now = new Date().toISOString();
  if (invitation.status === "draft" || invitation.status === "sent") {
    await supabase
      .from("invitations")
      .update({
        status: "opened",
        opened_at: now,
        first_opened_at: invitation.first_opened_at ?? now,
      })
      .eq("id", invitation.id);

    if (invitation.artist_id) {
      await supabase.from("artists").update({ relationship_status: "portal_opened" }).eq("id", invitation.artist_id);
    }

    await supabase.from("activity_log").insert({
      entity_type: "invitation",
      entity_id: invitation.id,
      actor_type: "artist",
      action: "opened",
      description: "Artist opened their Moshun Sessions portal link.",
    });

    for (const member of (
      await supabase.from("team_members").select("id").is("deleted_at", null).eq("is_active", true).in("role", ["owner", "admin"])
    ).data ?? []) {
      await supabase.from("notifications").insert({
        recipient_id: member.id,
        type: "invitation_opened",
        title: "Invitation opened",
        body: `${artist?.artist_name ?? invitation.email ?? "An artist"} just opened their portal link.`,
        entity_type: "invitation",
        entity_id: invitation.id,
      });
    }
  }

  const { data: sections } = await supabase
    .from("submission_sections")
    .select("*")
    .eq("submission_id", submission.id);

  const { data: settings } = await supabase.from("app_settings").select("*").eq("id", 1).maybeSingle();
  const { data: agreement } = await supabase.from("agreements").select("*").eq("is_active", true).order("version", { ascending: false }).limit(1).maybeSingle();
  const { data: questions } = await supabase.from("interview_questions").select("*").eq("template_name", "default").eq("is_active", true).order("sort_order");
  const { data: files } = await supabase.from("files").select("*").eq("submission_id", submission.id).is("deleted_at", null);

  return {
    invitation,
    artist,
    submission: submission as ArtistSubmission,
    sections: sections ?? [],
    settings,
    agreement,
    questions: questions ?? [],
    files: files ?? [],
  };
}

export async function markFormStartedAction(token: string, submissionId: string) {
  const invitation = await loadInvitationByToken(token);
  const supabase = createAdminClient();

  if (invitation.status === "opened") {
    await supabase
      .from("invitations")
      .update({ status: "form_started", form_started_at: new Date().toISOString() })
      .eq("id", invitation.id);
    if (invitation.artist_id) {
      await supabase.from("artists").update({ relationship_status: "form_started" }).eq("id", invitation.artist_id);
    }
  }
  await supabase.from("artist_submissions").update({ status: "in_progress" }).eq("id", submissionId).eq("status", "not_started");
}

export async function saveSectionAction(
  token: string,
  submissionId: string,
  sectionKey: SectionKey,
  data: Record<string, unknown>
) {
  const invitation = await loadInvitationByToken(token);
  const supabase = createAdminClient();

  const { data: submission } = await supabase
    .from("artist_submissions")
    .select("id, invitation_id")
    .eq("id", submissionId)
    .maybeSingle();

  if (!submission || submission.invitation_id !== invitation.id) {
    throw new PortalAccessError("This submission does not belong to your invitation.");
  }

  await supabase
    .from("submission_sections")
    .upsert(
      {
        submission_id: submissionId,
        section_key: sectionKey,
        status: "completed",
        data,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "submission_id,section_key" }
    );

  await supabase.from("artist_submissions").update({ current_step: sectionKey }).eq("id", submissionId);

  if (sectionKey === "terms") {
    const headerList = await headers();
    const { data: agreement } = await supabase
      .from("agreements")
      .select("id, version")
      .eq("is_active", true)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (agreement) {
      await supabase.from("agreement_acceptances").insert({
        submission_id: submissionId,
        agreement_id: agreement.id,
        agreement_version: agreement.version,
        full_legal_name: (data.full_legal_name as string) ?? "",
        signature_text: (data.signature_text as string) ?? "",
        ip_address: headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
        user_agent: headerList.get("user-agent") ?? null,
        acknowledgments: (data.acknowledgments as Record<string, boolean>) ?? {},
        consent_given: Boolean(data.consent_given),
      });

      await supabase.from("activity_log").insert({
        entity_type: "submission",
        entity_id: submissionId,
        actor_type: "artist",
        action: "terms_accepted",
        description: "Artist accepted the Moshun Sessions terms & expectations.",
      });
    }
  }
}

function readSection<T = Record<string, unknown>>(sections: { section_key: string; data: unknown }[], key: string): T {
  return (sections.find((s) => s.section_key === key)?.data ?? {}) as T;
}

export async function submitPortalAction(token: string, submissionId: string) {
  const invitation = await loadInvitationByToken(token);
  const supabase = createAdminClient();

  const { data: submission } = await supabase
    .from("artist_submissions")
    .select("*")
    .eq("id", submissionId)
    .maybeSingle();
  if (!submission || submission.invitation_id !== invitation.id) {
    throw new PortalAccessError("This submission does not belong to your invitation.");
  }

  const { data: sections } = await supabase.from("submission_sections").select("*").eq("submission_id", submissionId);
  const all = sections ?? [];

  const artistInfo = readSection<Record<string, string>>(all, "artist_info");
  const socialLinks = readSection<Record<string, string>>(all, "social_links");
  const song = readSection<Record<string, unknown>>(all, "song");
  const logistics = readSection<Record<string, unknown>>(all, "logistics");
  const promo = readSection<Record<string, string>>(all, "promo");
  const conversation = readSection<{ answers?: Record<string, string> }>(all, "conversation");

  const deliverables = [
    { platform: "instagram", item_key: "cinematic_intro", title: "Cinematic artist introduction" },
    { platform: "instagram", item_key: "performance", title: "Song performance post" },
    { platform: "instagram", item_key: "conversation", title: "Moshun Conversation post/clip" },
    { platform: "instagram", item_key: "story_clips", title: "Story clips" },
    { platform: "instagram", item_key: "bts", title: "Behind-the-scenes content" },
    { platform: "youtube", item_key: "full_episode", title: "Full Moshun Sessions episode" },
    { platform: "youtube", item_key: "performance_only", title: "Performance-only video" },
    { platform: "youtube", item_key: "cinematic_conversation", title: "Cinematic introduction and conversation video" },
    { platform: "youtube", item_key: "shorts", title: "YouTube Shorts" },
    { platform: "youtube", item_key: "thumbnail", title: "Custom thumbnail" },
    { platform: "artist_delivery", item_key: "final_performance", title: "Final performance video" },
    { platform: "artist_delivery", item_key: "vertical_clip", title: "Vertical performance clip" },
    { platform: "artist_delivery", item_key: "cinematic_intro", title: "Cinematic introduction" },
    { platform: "artist_delivery", item_key: "interview_clips", title: "Interview clips" },
  ];

  const tasks = [
    { title: "Review artist submission", category: "review", priority: "high" },
    { title: "Confirm shoot date with artist", category: "scheduling", priority: "high" },
    { title: "Prep interview questions", category: "pre-production", priority: "medium" },
    { title: "Confirm crew & equipment", category: "pre-production", priority: "medium" },
    { title: "Back up footage after shoot", category: "production", priority: "high" },
    { title: "Edit cinematic introduction", category: "post-production", priority: "medium" },
    { title: "Edit performance video", category: "post-production", priority: "medium" },
    { title: "Edit interview/conversation", category: "post-production", priority: "medium" },
    { title: "Send content drafts for artist review", category: "content", priority: "medium" },
    { title: "Schedule release", category: "release", priority: "medium" },
  ];

  const contentCalendar: { title: string; item_type: string; starts_at: string; notes?: string }[] = [];
  if (promo.upcoming_release_date) {
    contentCalendar.push({
      title: `${artistInfo.artist_name ?? "Artist"} — ${promo.current_release ?? "upcoming release"}`,
      item_type: "artist_release",
      starts_at: new Date(promo.upcoming_release_date).toISOString(),
      notes: promo.call_to_action,
    });
  }
  if (promo.upcoming_show_info) {
    contentCalendar.push({
      title: `${artistInfo.artist_name ?? "Artist"} — upcoming show`,
      item_type: "artist_show",
      starts_at: new Date().toISOString(),
      notes: promo.upcoming_show_info,
    });
  }

  const payload = {
    artist: {
      artist_name: artistInfo.artist_name,
      legal_name: artistInfo.legal_name,
      pronouns: artistInfo.pronouns,
      email: artistInfo.email,
      phone: artistInfo.phone,
      city: artistInfo.city,
      state: artistInfo.state,
      country: artistInfo.country,
      genre: artistInfo.genre,
      subgenre: artistInfo.subgenre,
      biography: artistInfo.biography,
      short_biography: artistInfo.short_biography,
      manager_name: artistInfo.manager_name,
      booking_contact: artistInfo.booking_contact,
      publicist_contact: artistInfo.publicist_contact,
    },
    social_links: Object.entries(socialLinks)
      .filter(([k]) => k !== "other_links")
      .map(([platform, url]) => ({ platform, handle: url, url })),
    song,
    availability: logistics,
    deliverables,
    tasks,
    content_calendar: contentCalendar,
  };

  const { data: result, error } = await supabase.rpc("finalize_artist_submission", {
    p_submission_id: submissionId,
    p_payload: payload,
  });
  if (error) throw new Error(error.message);

  const finalized = result?.[0];
  if (!finalized) throw new Error("Submission could not be finalized.");

  if (!finalized.already_finalized) {
    const answers = conversation.answers ?? {};
    const ctx = buildGenerationContext({ artistInfo, socialLinks, song, promo, conversationAnswers: answers });

    await createContentDraftsForSession(supabase, finalized.session_id, ctx);

    for (const question of Object.keys(answers)) {
      await supabase.from("interview_answers").insert({
        submission_id: submissionId,
        session_id: finalized.session_id,
        question_text: question,
        answer_text: answers[question],
      });
    }
  }

  return { referenceNumber: submission.reference_number, sessionId: finalized.session_id };
}
