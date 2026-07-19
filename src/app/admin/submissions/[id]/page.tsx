import Link from "next/link";
import { notFound } from "next/navigation";
import { FileAudio, FileImage, FileText, File as FileIcon, ExternalLink, AlarmClock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { titleCase, formatDate, formatDateTime } from "@/lib/utils";
import { reviewStatusTone, submissionStatusTone } from "@/lib/badge-tones";
import { buildGenerationContext } from "@/lib/content-generation/build-context";
import { ContentDraftCard } from "@/components/admin/content-draft-card";
import { SubmissionReviewPanel } from "@/components/admin/submission-review-panel";
import { SubmissionExportButtons } from "@/components/admin/submission-export-buttons";
import { SectionDataList } from "@/components/admin/section-data-list";
import { NoteForm } from "@/components/admin/note-form";
import { addSubmissionNoteAction } from "@/lib/actions/submissions";
import { SignedFileLink } from "@/components/admin/signed-file-link";
import type {
  ArtistSubmission, Artist, SubmissionSection, FileRecord, AgreementAcceptance, Agreement,
  Availability, Note, TeamMember, GeneratedContent, ContentItem,
} from "@/lib/types/database";

function fileIcon(mime?: string | null) {
  if (!mime) return FileIcon;
  if (mime.startsWith("audio/")) return FileAudio;
  if (mime.startsWith("image/")) return FileImage;
  if (mime === "application/pdf") return FileText;
  return FileIcon;
}

export default async function SubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: submission } = await supabase.from("artist_submissions").select("*").eq("id", id).maybeSingle();
  if (!submission) notFound();
  const s = submission as ArtistSubmission;

  const [
    { data: artist }, { data: sections }, { data: files }, { data: acceptances },
    { data: availability }, { data: notes }, { data: teamMembers },
  ] = await Promise.all([
    s.artist_id ? supabase.from("artists").select("*").eq("id", s.artist_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("submission_sections").select("*").eq("submission_id", id),
    supabase.from("files").select("*").eq("submission_id", id).is("deleted_at", null),
    supabase.from("agreement_acceptances").select("*").eq("submission_id", id),
    supabase.from("availability").select("*").eq("submission_id", id).maybeSingle(),
    supabase.from("notes").select("*").eq("entity_type", "submission").eq("entity_id", id).order("created_at", { ascending: false }),
    supabase.from("team_members").select("*").is("deleted_at", null).eq("is_active", true),
  ]);

  let agreement: Agreement | null = null;
  const acceptance = (acceptances as AgreementAcceptance[] | null)?.[0];
  if (acceptance) {
    const { data } = await supabase.from("agreements").select("*").eq("id", acceptance.agreement_id).maybeSingle();
    agreement = data as Agreement | null;
  }

  const sectionsData = (sections ?? []) as SubmissionSection[];
  const sectionMap = Object.fromEntries(sectionsData.map((sec) => [sec.section_key, sec.data]));

  let contentItems: (ContentItem & { generated_content: GeneratedContent[] })[] = [];
  if (s.session_id) {
    const { data } = await supabase
      .from("content_items")
      .select("*, generated_content(*)")
      .eq("session_id", s.session_id);
    contentItems = (data ?? []) as unknown as (ContentItem & { generated_content: GeneratedContent[] })[];
  }

  const generationContext = buildGenerationContext({
    artistInfo: (sectionMap.artist_info as Record<string, string>) ?? {},
    socialLinks: (sectionMap.social_links as Record<string, string>) ?? {},
    song: (sectionMap.song as Record<string, unknown>) ?? {},
    promo: (sectionMap.promo as Record<string, string>) ?? {},
    conversationAnswers: (sectionMap.conversation as { answers?: Record<string, string> })?.answers,
  });

  async function handleAddNote(body: string, _isPrivate: boolean) {
    "use server";
    void _isPrivate;
    await addSubmissionNoteAction(id, body);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-semibold text-foreground">{artist?.artist_name ?? "Unlinked submission"}</h1>
            <Badge tone={submissionStatusTone[s.status]}>{titleCase(s.status)}</Badge>
            <Badge tone={reviewStatusTone[s.review_status]}>{titleCase(s.review_status)}</Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Ref {s.reference_number} · Submitted {formatDateTime(s.submitted_at)}
            {s.session_id && (
              <>
                {" "}· <Link href={`/admin/sessions/${s.session_id}`} className="text-primary-light inline-flex items-center gap-0.5">Session <ExternalLink className="size-3" /></Link>
              </>
            )}
          </p>
        </div>
        <SubmissionExportButtons submission={s} artist={artist as Artist | null} sections={sectionMap} />
      </div>

      <SubmissionReviewPanel submission={s} teamMembers={(teamMembers ?? []) as TeamMember[]} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Artist information</CardTitle></CardHeader>
            <CardContent><SectionDataList data={(sectionMap.artist_info as Record<string, unknown>) ?? {}} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Social links</CardTitle></CardHeader>
            <CardContent><SectionDataList data={(sectionMap.social_links as Record<string, unknown>) ?? {}} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Performance song</CardTitle></CardHeader>
            <CardContent><SectionDataList data={(sectionMap.song as Record<string, unknown>) ?? {}} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Cinematic introduction</CardTitle></CardHeader>
            <CardContent><SectionDataList data={(sectionMap.cinematic as Record<string, unknown>) ?? {}} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Moshun Conversation</CardTitle></CardHeader>
            <CardContent>
              <SectionDataList data={((sectionMap.conversation as { answers?: Record<string, unknown> })?.answers) ?? {}} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Promotional information</CardTitle></CardHeader>
            <CardContent><SectionDataList data={(sectionMap.promo as Record<string, unknown>) ?? {}} /></CardContent>
          </Card>

          {contentItems.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">Generated content drafts</h2>
              <div className="space-y-4">
                {contentItems.map((item) =>
                  item.generated_content[0] ? (
                    <ContentDraftCard
                      key={item.id}
                      contentItem={item}
                      generatedContent={item.generated_content[0]}
                      generationContext={generationContext}
                    />
                  ) : null
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Uploaded files</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {files && files.length > 0 ? (
                (files as FileRecord[]).map((f) => {
                  const Icon = fileIcon(f.mime_type);
                  return (
                    <div key={f.id} className="flex items-center gap-2 rounded-lg border border-border p-2.5">
                      <Icon className="size-4 text-primary-light shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-foreground truncate">{f.file_name}</p>
                        <p className="text-[10px] text-muted-foreground">{titleCase(f.purpose)}</p>
                      </div>
                      <SignedFileLink fileId={f.id} />
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground">No files uploaded.</p>
              )}
            </CardContent>
          </Card>

          {agreement && acceptance && (
            <Card>
              <CardHeader><CardTitle>Terms &amp; signature</CardTitle></CardHeader>
              <CardContent className="space-y-1.5 text-sm text-muted">
                <p>Signed by <span className="text-foreground">{acceptance.full_legal_name}</span></p>
                <p className="italic">&ldquo;{acceptance.signature_text}&rdquo;</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(acceptance.signed_at)} · v{acceptance.agreement_version}</p>
                <p className="text-xs text-muted-foreground">{Object.values(acceptance.acknowledgments).filter(Boolean).length} of {Object.keys(acceptance.acknowledgments).length} terms acknowledged</p>
              </CardContent>
            </Card>
          )}

          {availability && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2"><AlarmClock className="size-4 text-primary-light" /><CardTitle>Availability</CardTitle></div>
              </CardHeader>
              <CardContent className="space-y-1.5 text-sm text-muted">
                <p>Preferred dates: <span className="text-foreground">{(availability as Availability).preferred_dates?.join(", ") || "—"}</span></p>
                <p>Guests: <span className="text-foreground">{(availability as Availability).guest_count ?? 0}</span></p>
                <p>Notes: <span className="text-foreground">{(availability as Availability).scheduling_notes || "—"}</span></p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Private notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <NoteForm action={handleAddNote} />
              <div className="space-y-3 pt-2 border-t border-border">
                {notes && notes.length > 0 ? (
                  (notes as Note[]).map((n) => (
                    <div key={n.id} className="text-sm">
                      <p className="text-foreground">{n.body}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(n.created_at)}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No notes yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
