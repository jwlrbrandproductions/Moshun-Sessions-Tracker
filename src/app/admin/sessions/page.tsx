import Link from "next/link";
import { Plus, Clapperboard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { productionStageTone } from "@/lib/badge-tones";
import { titleCase, formatDate } from "@/lib/utils";
import type { Session, Artist } from "@/lib/types/database";

export default async function SessionsPage() {
  const supabase = await createClient();
  const { data: sessions } = await supabase
    .from("sessions")
    .select("*, artists(artist_name, profile_photo_url)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Sessions</h1>
          <p className="text-sm text-muted mt-1">Every Moshun Sessions production, from draft to published.</p>
        </div>
        <Link href="/admin/sessions/new"><Button><Plus className="size-4" /> Create session</Button></Link>
      </div>

      {sessions && sessions.length > 0 ? (
        <div className="space-y-3">
          {(sessions as (Session & { artists: Pick<Artist, "artist_name"> | null })[]).map((s) => (
            <Link key={s.id} href={`/admin/sessions/${s.id}`}>
              <Card className="p-4 hover:border-border-strong transition-colors">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">{s.session_title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {s.artists?.artist_name ?? "No artist linked"} · {titleCase(s.session_type)} · {formatDate(s.shoot_date)}
                    </p>
                  </div>
                  <Badge tone={productionStageTone[s.production_stage]}>{titleCase(s.production_stage)}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Clapperboard}
          title="No sessions yet"
          description="Sessions are created automatically from submissions, or you can start one manually."
          action={<Link href="/admin/sessions/new"><Button size="sm"><Plus className="size-4" /> Create session</Button></Link>}
        />
      )}
    </div>
  );
}
