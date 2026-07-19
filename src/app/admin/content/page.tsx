import { Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/empty-state";
import { ContentDraftCard } from "@/components/admin/content-draft-card";
import { buildGenerationContext } from "@/lib/content-generation/build-context";
import type { ContentItem, GeneratedContent, Session, Artist, SubmissionSection } from "@/lib/types/database";

export default async function ContentPage() {
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("content_items")
    .select("*, generated_content(*), sessions(session_title, artist_submission_id, artists(artist_name))")
    .order("created_at", { ascending: false });

  const rows = (items ?? []) as unknown as (ContentItem & {
    generated_content: GeneratedContent[];
    sessions: (Pick<Session, "session_title" | "artist_submission_id"> & { artists: Pick<Artist, "artist_name"> | null }) | null;
  })[];

  const submissionIds = Array.from(new Set(rows.map((r) => r.sessions?.artist_submission_id).filter(Boolean))) as string[];
  const { data: allSections } = submissionIds.length > 0
    ? await supabase.from("submission_sections").select("*").in("submission_id", submissionIds)
    : { data: [] as SubmissionSection[] };

  const sectionsBySubmission = new Map<string, Record<string, unknown>>();
  for (const sec of allSections ?? []) {
    const existing = sectionsBySubmission.get(sec.submission_id) ?? {};
    existing[sec.section_key] = sec.data;
    sectionsBySubmission.set(sec.submission_id, existing);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Content</h1>
        <p className="text-sm text-muted mt-1">Every generated Instagram and YouTube draft, across all sessions.</p>
      </div>

      {rows.length > 0 ? (
        <div className="space-y-4">
          {rows.map((item) => {
            if (!item.generated_content[0]) return null;
            const submissionId = item.sessions?.artist_submission_id;
            const sectionMap = (submissionId && sectionsBySubmission.get(submissionId)) || {};
            const ctx = buildGenerationContext({
              artistInfo: (sectionMap.artist_info as Record<string, string>) ?? { artist_name: item.sessions?.artists?.artist_name ?? "" },
              socialLinks: (sectionMap.social_links as Record<string, string>) ?? {},
              song: (sectionMap.song as Record<string, unknown>) ?? {},
              promo: (sectionMap.promo as Record<string, string>) ?? {},
              conversationAnswers: (sectionMap.conversation as { answers?: Record<string, string> })?.answers,
            });
            return (
              <ContentDraftCard
                key={item.id}
                contentItem={item}
                generatedContent={item.generated_content[0]}
                generationContext={ctx}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Sparkles} title="No content generated yet" description="Drafts are created automatically when an artist submits their portal." />
      )}
    </div>
  );
}
