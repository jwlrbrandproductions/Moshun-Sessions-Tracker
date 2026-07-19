import { CalendarDays, Clapperboard } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { titleCase, formatDate } from "@/lib/utils";
import type { ContentCalendarItem, Session, Artist } from "@/lib/types/database";

export default async function CalendarPage() {
  const supabase = await createClient();
  const today = new Date().toISOString();

  const [{ data: calendarItems }, { data: sessions }] = await Promise.all([
    supabase.from("content_calendar").select("*, artists(artist_name)").gte("starts_at", today).order("starts_at", { ascending: true }).limit(30),
    supabase.from("sessions").select("*, artists(artist_name)").not("shoot_date", "is", null).gte("shoot_date", today.slice(0, 10)).order("shoot_date", { ascending: true }).limit(30),
  ]);

  type CalRow = ContentCalendarItem & { artists: Pick<Artist, "artist_name"> | null };
  type SessRow = Session & { artists: Pick<Artist, "artist_name"> | null };

  const combined = [
    ...((calendarItems ?? []) as CalRow[]).map((c) => ({ date: c.starts_at, label: c.title, type: titleCase(c.item_type), artist: c.artists?.artist_name, kind: "content" as const })),
    ...((sessions ?? []) as SessRow[]).map((s) => ({ date: s.shoot_date as string, label: s.session_title, type: "Shoot", artist: s.artists?.artist_name, kind: "session" as const })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Calendar</h1>
        <p className="text-sm text-muted mt-1">Upcoming shoots, releases, and posting deadlines.</p>
      </div>

      {combined.length > 0 ? (
        <div className="space-y-2">
          {combined.map((item, i) => (
            <Card key={i} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary-light shrink-0">
                  {item.kind === "session" ? <Clapperboard className="size-4" /> : <CalendarDays className="size-4" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.artist ?? "—"} · {formatDate(item.date)}</p>
                </div>
              </div>
              <Badge tone="muted">{item.type}</Badge>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={CalendarDays} title="Nothing scheduled yet" description="Shoots and content dates will appear here as sessions are scheduled." />
      )}
    </div>
  );
}
