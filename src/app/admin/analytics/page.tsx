import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AnalyticsChart } from "@/components/admin/analytics-chart";
import { addAnalyticsEntryAction } from "@/lib/actions/analytics";
import { formatDate } from "@/lib/utils";
import type { Analytics, Artist } from "@/lib/types/database";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const [{ data: analytics }, { data: artists }] = await Promise.all([
    supabase.from("analytics").select("*, artists(artist_name)").order("recorded_date", { ascending: true }),
    supabase.from("artists").select("id, artist_name").is("deleted_at", null).order("artist_name"),
  ]);

  const rows = (analytics ?? []) as (Analytics & { artists: Pick<Artist, "artist_name"> | null })[];
  const chartData = rows.map((r) => ({ date: formatDate(r.recorded_date), views: r.views, shares: r.shares }));

  const byArtist = new Map<string, { name: string; views: number }>();
  for (const r of rows) {
    const name = r.artists?.artist_name ?? "Unknown";
    const existing = byArtist.get(name) ?? { name, views: 0 };
    existing.views += r.views;
    byArtist.set(name, existing);
  }
  const topArtists = Array.from(byArtist.values()).sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Analytics</h1>
        <p className="text-sm text-muted mt-1">Manual performance tracking for published content. Platform integrations land in a later phase.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Views &amp; shares over time</CardTitle></CardHeader>
        <CardContent><AnalyticsChart data={chartData} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Top-performing artists</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {topArtists.length > 0 ? (
            topArtists.map((a) => (
              <div key={a.name} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{a.name}</span>
                <span className="text-muted">{a.views.toLocaleString()} views</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Add analytics entry</CardTitle></CardHeader>
        <CardContent>
          <form action={addAnalyticsEntryAction} className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
            <div className="col-span-2">
              <Label>Artist</Label>
              <Select name="artist_id" defaultValue="">
                <option value="">— Unlinked —</option>
                {artists?.map((a) => <option key={a.id} value={a.id}>{a.artist_name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Platform</Label>
              <Select name="platform" defaultValue="instagram">
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="artist_delivery">Artist delivery</option>
              </Select>
            </div>
            <div><Label>Date</Label><Input type="date" name="recorded_date" required /></div>
            <div><Label>Views</Label><Input type="number" name="views" min={0} /></div>
            <div><Label>Likes</Label><Input type="number" name="likes" min={0} /></div>
            <div><Label>Comments</Label><Input type="number" name="comments" min={0} /></div>
            <div><Label>Shares</Label><Input type="number" name="shares" min={0} /></div>
            <div><Label>New followers</Label><Input type="number" name="new_followers" min={0} /></div>
            <Button type="submit" className="col-span-2 sm:col-span-4 w-fit">Add entry</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
