import Link from "next/link";
import { Inbox, Music, Image as ImageIcon, FileCheck2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { reviewStatusTone, submissionStatusTone } from "@/lib/badge-tones";
import { titleCase, formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { ArtistSubmission, Artist, FileRecord, AgreementAcceptance } from "@/lib/types/database";

type Row = ArtistSubmission & {
  artists: Pick<Artist, "artist_name" | "profile_photo_url"> | null;
  files: Pick<FileRecord, "purpose">[];
  agreement_acceptances: Pick<AgreementAcceptance, "id">[];
};

export default async function SubmissionsPage() {
  const supabase = await createClient();
  const { data: submissions } = await supabase
    .from("artist_submissions")
    .select("*, artists(artist_name, profile_photo_url), files(purpose), agreement_acceptances(id)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  const rows = (submissions ?? []) as unknown as Row[];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Submissions</h1>
        <p className="text-sm text-muted mt-1">Review completed artist portals and convert them into productions.</p>
      </div>

      {rows.length > 0 ? (
        <div className="space-y-3">
          {rows.map((s) => {
            const songUploaded = s.files.some((f) => f.purpose === "performance_track");
            const photoUploaded = s.files.some((f) => f.purpose === "profile_image");
            const termsAccepted = s.agreement_acceptances.length > 0;

            return (
              <Link key={s.id} href={`/admin/submissions/${s.id}`}>
                <Card className="p-4 hover:border-border-strong transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-foreground">{s.artists?.artist_name ?? "Unlinked artist"}</p>
                        <Badge tone={submissionStatusTone[s.status]}>{titleCase(s.status)}</Badge>
                        <Badge tone={reviewStatusTone[s.review_status]}>{titleCase(s.review_status)}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Ref {s.reference_number} · Submitted {formatDateTime(s.submitted_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className={cn("flex items-center gap-1", songUploaded ? "text-success" : "text-muted-foreground")}>
                        <Music className="size-3.5" /> {songUploaded ? "Song uploaded" : "Song missing"}
                      </span>
                      <span className={cn("flex items-center gap-1", photoUploaded ? "text-success" : "text-muted-foreground")}>
                        <ImageIcon className="size-3.5" /> {photoUploaded ? "Photo uploaded" : "Photo missing"}
                      </span>
                      <span className={cn("flex items-center gap-1", termsAccepted ? "text-success" : "text-muted-foreground")}>
                        <FileCheck2 className="size-3.5" /> {termsAccepted ? "Terms signed" : "Terms pending"}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Inbox} title="No submissions yet" description="Completed artist portals will show up here for review." />
      )}
    </div>
  );
}
