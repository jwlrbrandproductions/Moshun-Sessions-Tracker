import Link from "next/link";
import {
  Users, Send, MailOpen, FileEdit, FileCheck, UserCheck, Clapperboard, Film, Scissors, Rocket,
  Eye, Share2, TrendingUp, CalendarClock, AlertTriangle, ListTodo, Plus, Sparkles, ClipboardList,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { titleCase, formatDate, formatDateTime } from "@/lib/utils";
import { productionStageTone, submissionStatusTone, contentStatusTone } from "@/lib/badge-tones";
import type { ArtistSubmission, Artist, Session, ActivityLogEntry, Task, ContentItem, GeneratedContent } from "@/lib/types/database";

const FILMED_STAGES = [
  "filmed", "footage_backed_up", "intro_edited", "performance_edited", "interview_edited",
  "color_graded", "audio_mixed", "internal_review", "artist_review", "content_copy_approved",
  "scheduled_for_release", "published", "analytics_reviewed", "archived",
];
const EDITED_STAGES = [
  "intro_edited", "performance_edited", "interview_edited", "color_graded", "audio_mixed",
  "internal_review", "artist_review", "content_copy_approved", "scheduled_for_release",
  "published", "analytics_reviewed", "archived",
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const [
    { count: totalArtists },
    { count: artistsInvited },
    { count: invitationsOpened },
    { count: formsStarted },
    { count: formsSubmitted },
    { count: artistsConfirmed },
    { count: overdueTasksCount },
    { data: sessions },
    { data: analytics },
    { data: recentSubmissions },
    { data: upcomingSessions },
    { data: awaitingApproval },
    { data: missingFilesSubmissions },
    { data: draftContent },
    { data: recentActivity },
    { data: overdueTasks },
  ] = await Promise.all([
    supabase.from("artists").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("invitations").select("id", { count: "exact", head: true }).neq("status", "draft").is("deleted_at", null),
    supabase.from("invitations").select("id", { count: "exact", head: true }).not("opened_at", "is", null),
    supabase.from("invitations").select("id", { count: "exact", head: true }).not("form_started_at", "is", null),
    supabase.from("artist_submissions").select("id", { count: "exact", head: true }).in("status", ["submitted", "under_review", "approved"]),
    supabase.from("artists").select("id", { count: "exact", head: true }).eq("relationship_status", "confirmed"),
    supabase.from("tasks").select("id", { count: "exact", head: true }).lt("due_date", today).neq("status", "done").is("deleted_at", null),
    supabase.from("sessions").select("id, production_stage, shoot_date").is("deleted_at", null),
    supabase.from("analytics").select("views, shares, new_followers"),
    supabase.from("artist_submissions").select("*, artists(artist_name)").order("submitted_at", { ascending: false }).limit(5),
    supabase.from("sessions").select("*, artists(artist_name)").gte("shoot_date", today).order("shoot_date", { ascending: true }).limit(5),
    supabase.from("artist_submissions").select("*, artists(artist_name)").eq("review_status", "under_review").limit(5),
    supabase.from("artist_submissions").select("*, artists(artist_name), files(purpose)").is("deleted_at", null).limit(20),
    supabase.from("generated_content").select("*, content_items(title, session_id)").eq("status", "needs_review").limit(5),
    supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(8),
    supabase.from("tasks").select("*").lt("due_date", today).neq("status", "done").is("deleted_at", null).limit(5),
  ]);

  const sessionRows = sessions ?? [];
  const sessionsScheduled = sessionRows.filter((s) => s.shoot_date && !FILMED_STAGES.includes(s.production_stage)).length;
  const sessionsFilmed = sessionRows.filter((s) => FILMED_STAGES.includes(s.production_stage)).length;
  const sessionsEdited = sessionRows.filter((s) => EDITED_STAGES.includes(s.production_stage)).length;
  const sessionsPublished = sessionRows.filter((s) => s.production_stage === "published").length;

  const totals = (analytics ?? []).reduce(
    (acc, row) => ({
      views: acc.views + (row.views ?? 0),
      shares: acc.shares + (row.shares ?? 0),
      followers: acc.followers + (row.new_followers ?? 0),
    }),
    { views: 0, shares: 0, followers: 0 }
  );

  const missingMaterials = (missingFilesSubmissions ?? []).filter((s) => {
    const purposes = (s.files as { purpose: string }[]).map((f) => f.purpose);
    return !purposes.includes("performance_track") || !purposes.includes("profile_image");
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted mt-1">Moshun Sessions production overview.</p>
      </div>

      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/artists/new"><Button size="sm" variant="secondary"><Plus className="size-3.5" /> Add artist</Button></Link>
          <Link href="/admin/invitations/new"><Button size="sm" variant="secondary"><Send className="size-3.5" /> Invite artist</Button></Link>
          <Link href="/admin/sessions"><Button size="sm" variant="secondary"><Clapperboard className="size-3.5" /> Create session</Button></Link>
          <Link href="/admin/submissions"><Button size="sm" variant="secondary"><ClipboardList className="size-3.5" /> Review submission</Button></Link>
          <Link href="/admin/content"><Button size="sm" variant="secondary"><Sparkles className="size-3.5" /> Generate captions</Button></Link>
          <Link href="/admin/calendar"><Button size="sm" variant="secondary"><CalendarClock className="size-3.5" /> Schedule shoot</Button></Link>
          <Link href="/admin/tasks"><Button size="sm" variant="secondary"><ListTodo className="size-3.5" /> Add task</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard label="Total artists" value={totalArtists ?? 0} icon={Users} />
        <StatCard label="Artists invited" value={artistsInvited ?? 0} icon={Send} />
        <StatCard label="Invitations opened" value={invitationsOpened ?? 0} icon={MailOpen} />
        <StatCard label="Forms started" value={formsStarted ?? 0} icon={FileEdit} />
        <StatCard label="Forms submitted" value={formsSubmitted ?? 0} icon={FileCheck} tone="success" />
        <StatCard label="Artists confirmed" value={artistsConfirmed ?? 0} icon={UserCheck} tone="success" />
        <StatCard label="Sessions scheduled" value={sessionsScheduled} icon={Clapperboard} />
        <StatCard label="Sessions filmed" value={sessionsFilmed} icon={Film} />
        <StatCard label="Sessions edited" value={sessionsEdited} icon={Scissors} />
        <StatCard label="Sessions published" value={sessionsPublished} icon={Rocket} tone="success" />
        <StatCard label="Total views" value={totals.views.toLocaleString()} icon={Eye} />
        <StatCard label="Total shares" value={totals.shares.toLocaleString()} icon={Share2} />
        <StatCard label="Follower growth" value={totals.followers.toLocaleString()} icon={TrendingUp} tone="success" />
        <StatCard label="Upcoming shoots" value={upcomingSessions?.length ?? 0} icon={CalendarClock} />
        <StatCard label="Missing materials" value={missingMaterials.length} icon={AlertTriangle} tone="warning" />
        <StatCard label="Overdue tasks" value={overdueTasksCount ?? 0} icon={ListTodo} tone={(overdueTasksCount ?? 0) > 0 ? "danger" : "muted"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Recent artist submissions</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {recentSubmissions && recentSubmissions.length > 0 ? (
                (recentSubmissions as (ArtistSubmission & { artists: Pick<Artist, "artist_name"> | null })[]).map((s) => (
                  <Link key={s.id} href={`/admin/submissions/${s.id}`} className="flex items-center justify-between rounded-xl border border-border p-3 hover:border-border-strong transition-colors">
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.artists?.artist_name ?? "Unlinked"}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(s.submitted_at)}</p>
                    </div>
                    <Badge tone={submissionStatusTone[s.status]}>{titleCase(s.status)}</Badge>
                  </Link>
                ))
              ) : (
                <EmptyState icon={ClipboardList} title="No submissions yet" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Upcoming sessions</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {upcomingSessions && upcomingSessions.length > 0 ? (
                (upcomingSessions as (Session & { artists: Pick<Artist, "artist_name"> | null })[]).map((s) => (
                  <Link key={s.id} href={`/admin/sessions/${s.id}`} className="flex items-center justify-between rounded-xl border border-border p-3 hover:border-border-strong transition-colors">
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.artists?.artist_name ?? s.session_title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(s.shoot_date)}</p>
                    </div>
                    <Badge tone={productionStageTone[s.production_stage]}>{titleCase(s.production_stage)}</Badge>
                  </Link>
                ))
              ) : (
                <EmptyState icon={CalendarClock} title="No shoots scheduled" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Draft captions awaiting review</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {draftContent && draftContent.length > 0 ? (
                (draftContent as (GeneratedContent & { content_items: Pick<ContentItem, "title" | "session_id"> | null })[]).map((c) => (
                  <Link key={c.id} href={`/admin/content`} className="flex items-center justify-between rounded-xl border border-border p-3 hover:border-border-strong transition-colors">
                    <p className="text-sm text-foreground">{c.content_items?.title ?? "Content draft"}</p>
                    <Badge tone={contentStatusTone[c.status]}>{titleCase(c.status)}</Badge>
                  </Link>
                ))
              ) : (
                <EmptyState icon={Sparkles} title="No drafts waiting on review" />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Artists awaiting approval</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {awaitingApproval && awaitingApproval.length > 0 ? (
                (awaitingApproval as (ArtistSubmission & { artists: Pick<Artist, "artist_name"> | null })[]).map((s) => (
                  <Link key={s.id} href={`/admin/submissions/${s.id}`} className="block text-sm text-foreground hover:text-primary-light">
                    {s.artists?.artist_name ?? "Unlinked artist"}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">All caught up.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Missing materials</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {missingMaterials.length > 0 ? (
                missingMaterials.slice(0, 5).map((s) => (
                  <Link key={s.id} href={`/admin/submissions/${s.id}`} className="block text-sm text-foreground hover:text-primary-light">
                    {(s.artists as { artist_name?: string } | null)?.artist_name ?? "Unlinked artist"}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nothing missing.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Overdue tasks</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {overdueTasks && overdueTasks.length > 0 ? (
                (overdueTasks as Task[]).map((t) => (
                  <div key={t.id} className="text-sm">
                    <p className="text-foreground">{t.title}</p>
                    <p className="text-xs text-danger">Due {formatDate(t.due_date)}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nothing overdue.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {recentActivity && recentActivity.length > 0 ? (
                (recentActivity as ActivityLogEntry[]).map((a) => (
                  <div key={a.id} className="flex gap-2.5 text-sm">
                    <div className="mt-1.5 size-1.5 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-foreground">{a.description ?? a.action}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(a.created_at)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No activity yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
