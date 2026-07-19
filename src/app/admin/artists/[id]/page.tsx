import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Instagram, Youtube, Music2, Globe, Mail, Phone, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { relationshipStatusTone, artistTierTone, submissionStatusTone, productionStageTone } from "@/lib/badge-tones";
import { titleCase, formatDate, formatDateTime } from "@/lib/utils";
import { NoteForm } from "@/components/admin/note-form";
import { addArtistNoteAction } from "@/lib/actions/artists";
import type { Artist, Note, ActivityLogEntry, ArtistSubmission, Session } from "@/lib/types/database";

export default async function ArtistProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: artist }, { data: notes }, { data: activity }, { data: submissions }, { data: sessions }] =
    await Promise.all([
      supabase.from("artists").select("*").eq("id", id).maybeSingle(),
      supabase.from("notes").select("*").eq("entity_type", "artist").eq("entity_id", id).order("created_at", { ascending: false }),
      supabase.from("activity_log").select("*").eq("entity_type", "artist").eq("entity_id", id).order("created_at", { ascending: false }).limit(20),
      supabase.from("artist_submissions").select("*").eq("artist_id", id).order("created_at", { ascending: false }),
      supabase.from("sessions").select("*").eq("artist_id", id).order("created_at", { ascending: false }),
    ]);

  if (!artist) notFound();
  const a = artist as Artist;

  async function handleAddNote(body: string, isPrivate: boolean) {
    "use server";
    await addArtistNoteAction(id, body, isPrivate);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={a.artist_name} src={a.profile_photo_url} size="lg" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">{a.artist_name}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <Badge tone={artistTierTone[a.artist_tier]}>{titleCase(a.artist_tier)}</Badge>
              <Badge tone={relationshipStatusTone[a.relationship_status]}>{titleCase(a.relationship_status)}</Badge>
              {a.genre && <Badge tone="muted">{a.genre}</Badge>}
            </div>
          </div>
        </div>
        <Link href={`/admin/artists/${id}/edit`}>
          <Button variant="secondary"><Pencil className="size-4" /> Edit artist</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Biography</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted leading-relaxed">{a.short_biography || "No short biography on file yet."}</p>
              {a.biography && <p className="text-sm text-muted leading-relaxed">{a.biography}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Session history</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {sessions && sessions.length > 0 ? (
                (sessions as Session[]).map((s) => (
                  <Link
                    key={s.id}
                    href={`/admin/sessions/${s.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-3 hover:border-border-strong transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.session_title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{titleCase(s.session_type)} · {formatDate(s.shoot_date)}</p>
                    </div>
                    <Badge tone={productionStageTone[s.production_stage]}>{titleCase(s.production_stage)}</Badge>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No sessions yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Submission history</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {submissions && submissions.length > 0 ? (
                (submissions as ArtistSubmission[]).map((s) => (
                  <Link
                    key={s.id}
                    href={`/admin/submissions/${s.id}`}
                    className="flex items-center justify-between rounded-xl border border-border p-3 hover:border-border-strong transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">Ref. {s.reference_number}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Submitted {formatDate(s.submitted_at)}</p>
                    </div>
                    <Badge tone={submissionStatusTone[s.status]}>{titleCase(s.status)}</Badge>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No submissions yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {activity && activity.length > 0 ? (
                (activity as ActivityLogEntry[]).map((entry) => (
                  <div key={entry.id} className="flex gap-3 text-sm">
                    <div className="mt-1.5 size-1.5 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-foreground">{entry.description ?? entry.action}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(entry.created_at)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {a.email && <p className="flex items-center gap-2 text-muted"><Mail className="size-4" /> {a.email}</p>}
              {a.phone && <p className="flex items-center gap-2 text-muted"><Phone className="size-4" /> {a.phone}</p>}
              {(a.city || a.state || a.country) && (
                <p className="flex items-center gap-2 text-muted">
                  <MapPin className="size-4" /> {[a.city, a.state, a.country].filter(Boolean).join(", ")}
                </p>
              )}
              {a.instagram && <p className="flex items-center gap-2 text-muted"><Instagram className="size-4" /> {a.instagram}</p>}
              {a.youtube && <p className="flex items-center gap-2 text-muted"><Youtube className="size-4" /> {a.youtube}</p>}
              {a.spotify && <p className="flex items-center gap-2 text-muted"><Music2 className="size-4" /> {a.spotify}</p>}
              {a.website && <p className="flex items-center gap-2 text-muted"><Globe className="size-4" /> {a.website}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Tracking</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-muted">
              <p>Audience size: <span className="text-foreground">{a.audience_size?.toLocaleString() ?? "—"}</span></p>
              <p>Avg. engagement: <span className="text-foreground">{a.average_engagement ? `${a.average_engagement}%` : "—"}</span></p>
              <p>Source: <span className="text-foreground">{a.source_of_discovery ?? "—"}</span></p>
              <p>Date added: <span className="text-foreground">{formatDate(a.date_added)}</span></p>
              {a.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {a.tags.map((t) => <Badge key={t} tone="muted">{t}</Badge>)}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <NoteForm action={handleAddNote} />
              <div className="space-y-3 pt-2 border-t border-border">
                {notes && notes.length > 0 ? (
                  (notes as Note[]).map((n) => (
                    <div key={n.id} className="text-sm">
                      <p className="text-foreground">{n.body}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDateTime(n.created_at)}{n.is_private ? " · Private" : ""}</p>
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
