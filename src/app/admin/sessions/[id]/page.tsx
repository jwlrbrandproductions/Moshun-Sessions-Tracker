import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SessionStageSelect } from "@/components/admin/session-stage-select";
import { DeliverableStatusControl } from "@/components/admin/deliverable-status-control";
import { TaskStatusControl } from "@/components/admin/task-status-control";
import { ContentDraftCard } from "@/components/admin/content-draft-card";
import { titleCase, formatDate } from "@/lib/utils";
import { taskPriorityTone } from "@/lib/badge-tones";
import { buildGenerationContext } from "@/lib/content-generation/build-context";
import type {
  Session, Artist, Deliverable, Task, ContentItem, GeneratedContent, SubmissionSection,
} from "@/lib/types/database";

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: session } = await supabase.from("sessions").select("*, artists(artist_name, profile_photo_url, genre)").eq("id", id).maybeSingle();
  if (!session) notFound();
  const s = session as Session & { artists: Pick<Artist, "artist_name" | "profile_photo_url" | "genre"> | null };

  const [{ data: deliverables }, { data: tasks }, { data: contentItems }, { data: sections }] = await Promise.all([
    supabase.from("deliverables").select("*").eq("session_id", id).order("platform"),
    supabase.from("tasks").select("*").eq("session_id", id).is("deleted_at", null),
    supabase.from("content_items").select("*, generated_content(*)").eq("session_id", id),
    s.artist_submission_id
      ? supabase.from("submission_sections").select("*").eq("submission_id", s.artist_submission_id)
      : Promise.resolve({ data: [] as SubmissionSection[] }),
  ]);

  const sectionMap = Object.fromEntries((sections ?? []).map((sec) => [sec.section_key, sec.data]));
  const generationContext = buildGenerationContext({
    artistInfo: (sectionMap.artist_info as Record<string, string>) ?? { artist_name: s.artists?.artist_name ?? "" },
    socialLinks: (sectionMap.social_links as Record<string, string>) ?? {},
    song: (sectionMap.song as Record<string, unknown>) ?? { title: s.song_title ?? "" },
    promo: (sectionMap.promo as Record<string, string>) ?? {},
    conversationAnswers: (sectionMap.conversation as { answers?: Record<string, string> })?.answers,
  });

  const items = (contentItems ?? []) as unknown as (ContentItem & { generated_content: GeneratedContent[] })[];
  const groupedDeliverables = { instagram: [], youtube: [], artist_delivery: [] } as Record<string, Deliverable[]>;
  for (const d of (deliverables ?? []) as Deliverable[]) groupedDeliverables[d.platform]?.push(d);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{s.session_title}</h1>
          <p className="text-sm text-muted mt-1">
            {s.artists?.artist_name ?? "No artist linked"} · {titleCase(s.session_type)} · {formatDate(s.shoot_date)}
          </p>
        </div>
        <SessionStageSelect sessionId={s.id} stage={s.production_stage} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Production details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm">
              <p className="text-muted-foreground">Location</p><p className="text-foreground">{s.location || "—"}</p>
              <p className="text-muted-foreground">Call time</p><p className="text-foreground">{s.call_time || "—"}</p>
              <p className="text-muted-foreground">Crew</p><p className="text-foreground">{s.crew || "—"}</p>
              <p className="text-muted-foreground">Equipment</p><p className="text-foreground">{s.equipment_needed || "—"}</p>
              <p className="text-muted-foreground">Release date</p><p className="text-foreground">{formatDate(s.release_date)}</p>
              <p className="text-muted-foreground">Budget</p><p className="text-foreground">{s.estimated_budget ? `$${s.estimated_budget}` : "—"}</p>
              {s.production_notes && (<><p className="text-muted-foreground">Notes</p><p className="text-foreground whitespace-pre-wrap">{s.production_notes}</p></>)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Deliverables</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(groupedDeliverables).map(([platform, items]) =>
                items.length > 0 ? (
                  <div key={platform}>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{titleCase(platform)}</p>
                    <div className="space-y-1.5">
                      {items.map((d) => (
                        <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-2.5">
                          <p className="text-sm text-foreground">{d.title}</p>
                          <DeliverableStatusControl deliverableId={d.id} status={d.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
              {(deliverables ?? []).length === 0 && <p className="text-sm text-muted-foreground">No deliverables tracked yet.</p>}
            </CardContent>
          </Card>

          {items.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">Content drafts</h2>
              <div className="space-y-4">
                {items.map((item) =>
                  item.generated_content[0] ? (
                    <ContentDraftCard key={item.id} contentItem={item} generatedContent={item.generated_content[0]} generationContext={generationContext} />
                  ) : null
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {tasks && tasks.length > 0 ? (
                (tasks as Task[]).map((t) => (
                  <div key={t.id} className="rounded-lg border border-border p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-foreground">{t.title}</p>
                      <Badge tone={taskPriorityTone[t.priority]}>{titleCase(t.priority)}</Badge>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-xs text-muted-foreground">{formatDate(t.due_date)}</p>
                      <TaskStatusControl taskId={t.id} status={t.status} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No tasks yet.</p>
              )}
            </CardContent>
          </Card>

          {s.artist_id && (
            <Card>
              <CardHeader><CardTitle>Artist</CardTitle></CardHeader>
              <CardContent>
                <Link href={`/admin/artists/${s.artist_id}`} className="text-sm text-primary-light hover:underline">
                  {s.artists?.artist_name} →
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
