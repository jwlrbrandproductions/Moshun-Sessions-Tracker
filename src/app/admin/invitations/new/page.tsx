import { createClient } from "@/lib/supabase/server";
import { createInvitationAction } from "@/lib/actions/invitations";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldHint } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { INVITATION_TYPES, CONTACT_METHODS } from "@/lib/validations/invitation";
import { titleCase } from "@/lib/utils";

export default async function NewInvitationPage() {
  const supabase = await createClient();
  const { data: artists } = await supabase
    .from("artists")
    .select("id, artist_name, email")
    .is("deleted_at", null)
    .order("artist_name");

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Invite an artist</h1>
        <p className="text-sm text-muted mt-1">Generate a unique, secure portal link for this artist.</p>
      </div>

      <form action={createInvitationAction}>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Invitation details</CardTitle>
              <CardDescription>Link to an existing artist, or leave unlinked for a brand-new prospect.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Existing artist</Label>
              <Select name="artist_id" defaultValue="">
                <option value="">— Not linked yet —</option>
                {artists?.map((a) => (
                  <option key={a.id} value={a.id}>{a.artist_name}{a.email ? ` (${a.email})` : ""}</option>
                ))}
              </Select>
              <FieldHint>Selecting an artist auto-populates their name inside the portal.</FieldHint>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Email</Label>
                <Input name="email" type="email" placeholder="artist@email.com" />
              </div>
              <div>
                <Label>Phone (optional)</Label>
                <Input name="phone" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Invitation type</Label>
                <Select name="invitation_type" defaultValue="new_artist">
                  {INVITATION_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
                </Select>
              </div>
              <div>
                <Label>Intended contact method</Label>
                <Select name="contact_method" defaultValue="email">
                  {CONTACT_METHODS.map((m) => <option key={m} value={m}>{titleCase(m)}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label>Link expires in (days)</Label>
              <Input name="expires_in_days" type="number" defaultValue={30} min={1} max={180} />
            </div>
            <div>
              <Label>Custom welcome message</Label>
              <Textarea name="welcome_message" rows={3} placeholder="A personal note shown at the top of their portal…" />
            </div>
            <div>
              <Label>Internal notes</Label>
              <Textarea name="notes" rows={2} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end mt-6">
          <Button type="submit">Generate invitation link</Button>
        </div>
      </form>
    </div>
  );
}
