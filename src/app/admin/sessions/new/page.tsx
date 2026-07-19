import { createClient } from "@/lib/supabase/server";
import { createSessionAction } from "@/lib/actions/sessions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SESSION_TYPES, PRODUCTION_STAGES } from "@/lib/validations/session";
import { titleCase } from "@/lib/utils";

export default async function NewSessionPage() {
  const supabase = await createClient();
  const { data: artists } = await supabase.from("artists").select("id, artist_name").is("deleted_at", null).order("artist_name");

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Create session</h1>
        <p className="text-sm text-muted mt-1">Start a new Moshun Sessions production manually.</p>
      </div>

      <form action={createSessionAction}>
        <Card>
          <CardHeader><CardTitle>Session details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label required>Session title</Label>
              <Input name="session_title" required />
            </div>
            <div>
              <Label>Artist</Label>
              <Select name="artist_id" defaultValue="">
                <option value="">— Unassigned —</option>
                {artists?.map((a) => <option key={a.id} value={a.id}>{a.artist_name}</option>)}
              </Select>
            </div>
            <div><Label>Song title</Label><Input name="song_title" /></div>
            <div>
              <Label>Session type</Label>
              <Select name="session_type" defaultValue="studio_session">
                {SESSION_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
              </Select>
            </div>
            <div>
              <Label>Production stage</Label>
              <Select name="production_stage" defaultValue="artist_identified">
                {PRODUCTION_STAGES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
              </Select>
            </div>
            <div><Label>Location</Label><Input name="location" /></div>
            <div><Label>Shoot date</Label><Input type="date" name="shoot_date" /></div>
            <div><Label>Call time</Label><Input type="time" name="call_time" /></div>
            <div><Label>Estimated end time</Label><Input type="time" name="estimated_end_time" /></div>
            <div><Label>Release date</Label><Input type="date" name="release_date" /></div>
            <div><Label>Estimated budget</Label><Input type="number" step="0.01" name="estimated_budget" /></div>
            <div><Label>Crew</Label><Input name="crew" /></div>
            <div className="sm:col-span-2"><Label>Equipment needed</Label><Textarea name="equipment_needed" rows={2} /></div>
            <div className="sm:col-span-2"><Label>Production notes</Label><Textarea name="production_notes" rows={3} /></div>
          </CardContent>
        </Card>
        <div className="flex justify-end mt-6">
          <Button type="submit">Create session</Button>
        </div>
      </form>
    </div>
  );
}
