import { Megaphone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { createOutreachAction } from "@/lib/actions/outreach";
import { CONTACT_METHODS } from "@/lib/validations/invitation";
import { titleCase, formatDate } from "@/lib/utils";
import type { Outreach, Artist } from "@/lib/types/database";

export default async function OutreachPage() {
  const supabase = await createClient();
  const [{ data: outreach }, { data: artists }] = await Promise.all([
    supabase.from("outreach").select("*, artists(artist_name)").order("date_contacted", { ascending: false }),
    supabase.from("artists").select("id, artist_name").is("deleted_at", null).order("artist_name"),
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Outreach</h1>
        <p className="text-sm text-muted mt-1">Track first-touch and follow-up contact with prospective artists.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Log outreach</CardTitle></CardHeader>
        <CardContent>
          <form action={createOutreachAction} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <Label>Artist</Label>
              <Select name="artist_id" required defaultValue="">
                <option value="" disabled>Select an artist…</option>
                {artists?.map((a) => <option key={a.id} value={a.id}>{a.artist_name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Contact method</Label>
              <Select name="contact_method" defaultValue="instagram_dm">
                {CONTACT_METHODS.map((m) => <option key={m} value={m}>{titleCase(m)}</option>)}
              </Select>
            </div>
            <div><Label>Follow-up date</Label><Input type="date" name="follow_up_date" /></div>
            <div className="sm:col-span-2"><Label>Message sent</Label><Input name="message_sent" /></div>
            <div><Label>Notes</Label><Input name="notes" /></div>
            <Button type="submit" className="sm:col-span-3 w-fit">Log outreach</Button>
          </form>
        </CardContent>
      </Card>

      {outreach && outreach.length > 0 ? (
        <div className="space-y-2">
          {(outreach as (Outreach & { artists: Pick<Artist, "artist_name"> | null })[]).map((o) => (
            <Card key={o.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{o.artists?.artist_name ?? "Unlinked"}</p>
                    <Badge tone="muted">{titleCase(o.contact_method)}</Badge>
                    {o.portal_completed && <Badge tone="success">Portal completed</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(o.date_contacted)}{o.message_sent ? ` · "${o.message_sent}"` : ""}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title="No outreach logged yet" />
      )}
    </div>
  );
}
