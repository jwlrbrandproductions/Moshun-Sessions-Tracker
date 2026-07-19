import { redirect } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadInvitationByToken, PortalAccessError } from "@/lib/portal-auth";
import { Logo } from "@/components/ui/logo";
import { Card, CardContent } from "@/components/ui/card";
import { PrintButton } from "@/components/portal/print-button";
import { cn, formatDate } from "@/lib/utils";
import type { ArtistStatusStage } from "@/lib/types/database";

const STATUS_TIMELINE: { key: ArtistStatusStage; label: string }[] = [
  { key: "submission_received", label: "Submission received" },
  { key: "under_review", label: "Under review" },
  { key: "additional_info_requested", label: "Additional information requested" },
  { key: "approved", label: "Approved" },
  { key: "scheduling_in_progress", label: "Scheduling in progress" },
  { key: "shoot_scheduled", label: "Shoot scheduled" },
  { key: "filmed", label: "Filmed" },
  { key: "editing", label: "Editing" },
  { key: "artist_review", label: "Artist review" },
  { key: "scheduled_for_release", label: "Scheduled for release" },
  { key: "published", label: "Published" },
];

export default async function ArtistPortalStatusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  try {
    const invitation = await loadInvitationByToken(token);
    const supabase = createAdminClient();
    const { data: submission } = await supabase
      .from("artist_submissions")
      .select("*")
      .eq("invitation_id", invitation.id)
      .maybeSingle();

    if (!submission) redirect(`/artist-portal/${token}`);
    if (submission.status !== "submitted" && submission.status !== "approved" && submission.status !== "declined") {
      redirect(`/artist-portal/${token}`);
    }

    const { data: artist } = invitation.artist_id
      ? await supabase.from("artists").select("artist_name").eq("id", invitation.artist_id).maybeSingle()
      : { data: null };

    const currentIndex = STATUS_TIMELINE.findIndex((s) => s.key === submission.artist_status);
    const declined = submission.status === "declined";

    return (
      <div className="min-h-screen py-10 px-4">
        <div className="max-w-lg mx-auto">
          <div className="flex justify-center mb-8"><Logo size="lg" /></div>

          <Card className="p-6 text-center" glow>
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary-light">
              <CheckCircle2 className="size-7" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">
              {declined ? "Submission update" : `Thanks, ${artist?.artist_name?.split(" ")[0] ?? "there"}!`}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {declined
                ? "The Moshun Sessions team has reached out with an update on your submission."
                : "Your Moshun Sessions portal has been submitted successfully."}
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Reference number <span className="font-mono text-foreground">{submission.reference_number}</span> · Submitted {formatDate(submission.submitted_at)}
            </p>
            <PrintButton />
          </Card>

          {!declined && (
            <Card className="p-6 mt-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">Where things stand</h2>
              <div className="space-y-0">
                {STATUS_TIMELINE.map((step, i) => {
                  const done = currentIndex >= 0 && i <= currentIndex;
                  return (
                    <div key={step.key} className="flex items-center gap-3">
                      <div className="flex flex-col items-center">
                        {done ? (
                          <CheckCircle2 className="size-4 text-primary-light" />
                        ) : (
                          <Circle className="size-4 text-muted-foreground" />
                        )}
                        {i < STATUS_TIMELINE.length - 1 && (
                          <div className={cn("w-px h-6", done ? "bg-primary/40" : "bg-border")} />
                        )}
                      </div>
                      <p className={cn("text-sm py-1", done ? "text-foreground" : "text-muted-foreground")}>{step.label}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          <CardContent className="text-center mt-6">
            <p className="text-xs text-muted-foreground">
              Bookmark this link to check your status anytime. Questions? Reach out to the Moshun Sessions team who invited you.
            </p>
          </CardContent>
        </div>
      </div>
    );
  } catch (err) {
    if (err instanceof PortalAccessError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <Logo size="lg" />
          <h1 className="mt-8 text-xl font-semibold text-foreground">This link isn&apos;t available</h1>
          <p className="mt-3 max-w-sm text-sm text-muted">{err.message}</p>
        </div>
      );
    }
    throw err;
  }
}
