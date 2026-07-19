"use client";

import { useFormStatus } from "react-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ARTIST_TIERS, RELATIONSHIP_STATUSES } from "@/lib/validations/artist";
import { titleCase } from "@/lib/utils";
import type { Artist } from "@/lib/types/database";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" isLoading={pending}>
      {label}
    </Button>
  );
}

export function ArtistForm({
  action,
  defaultValues,
  submitLabel = "Save artist",
}: {
  action: (formData: FormData) => void;
  defaultValues?: Partial<Artist>;
  submitLabel?: string;
}) {
  const d = defaultValues ?? {};

  return (
    <form action={action} className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Artist identity</CardTitle>
            <CardDescription>Core name and demographic details.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Artist name</Label>
            <Input name="artist_name" defaultValue={d.artist_name} required />
          </div>
          <div>
            <Label>Legal name</Label>
            <Input name="legal_name" defaultValue={d.legal_name ?? ""} />
          </div>
          <div>
            <Label>Pronouns</Label>
            <Input name="pronouns" defaultValue={d.pronouns ?? ""} placeholder="she/her, he/him, they/them" />
          </div>
          <div>
            <Label>Genre</Label>
            <Input name="genre" defaultValue={d.genre ?? ""} />
          </div>
          <div>
            <Label>Subgenre</Label>
            <Input name="subgenre" defaultValue={d.subgenre ?? ""} />
          </div>
          <div />
          <div className="sm:col-span-2">
            <Label>Short biography</Label>
            <Textarea name="short_biography" defaultValue={d.short_biography ?? ""} rows={2} />
          </div>
          <div className="sm:col-span-2">
            <Label>Full biography</Label>
            <Textarea name="biography" defaultValue={d.biography ?? ""} rows={4} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Email</Label>
            <Input name="email" type="email" defaultValue={d.email ?? ""} />
          </div>
          <div>
            <Label>Phone</Label>
            <Input name="phone" defaultValue={d.phone ?? ""} />
          </div>
          <div>
            <Label>City</Label>
            <Input name="city" defaultValue={d.city ?? ""} />
          </div>
          <div>
            <Label>State</Label>
            <Input name="state" defaultValue={d.state ?? ""} />
          </div>
          <div>
            <Label>Country</Label>
            <Input name="country" defaultValue={d.country ?? ""} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social &amp; streaming</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Instagram</Label><Input name="instagram" defaultValue={d.instagram ?? ""} /></div>
          <div><Label>TikTok</Label><Input name="tiktok" defaultValue={d.tiktok ?? ""} /></div>
          <div><Label>YouTube</Label><Input name="youtube" defaultValue={d.youtube ?? ""} /></div>
          <div><Label>Spotify</Label><Input name="spotify" defaultValue={d.spotify ?? ""} /></div>
          <div><Label>Apple Music</Label><Input name="apple_music" defaultValue={d.apple_music ?? ""} /></div>
          <div><Label>SoundCloud</Label><Input name="soundcloud" defaultValue={d.soundcloud ?? ""} /></div>
          <div className="sm:col-span-2"><Label>Website</Label><Input name="website" defaultValue={d.website ?? ""} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Representation</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Management contact</Label><Input name="management_contact" defaultValue={d.management_contact ?? ""} /></div>
          <div><Label>Booking contact</Label><Input name="booking_contact" defaultValue={d.booking_contact ?? ""} /></div>
          <div><Label>Publicist contact</Label><Input name="publicist_contact" defaultValue={d.publicist_contact ?? ""} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Classification &amp; tracking</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Artist tier</Label>
            <Select name="artist_tier" defaultValue={d.artist_tier ?? "new_prospect"}>
              {ARTIST_TIERS.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
            </Select>
          </div>
          <div>
            <Label>Relationship status</Label>
            <Select name="relationship_status" defaultValue={d.relationship_status ?? "not_contacted"}>
              {RELATIONSHIP_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </Select>
          </div>
          <div>
            <Label>Priority level</Label>
            <Input name="priority_level" defaultValue={d.priority_level ?? ""} placeholder="e.g. A, B, C" />
          </div>
          <div>
            <Label>Audience size</Label>
            <Input name="audience_size" type="number" min={0} defaultValue={d.audience_size ?? ""} />
          </div>
          <div>
            <Label>Average engagement (%)</Label>
            <Input name="average_engagement" type="number" step="0.01" min={0} defaultValue={d.average_engagement ?? ""} />
          </div>
          <div>
            <Label>Tags</Label>
            <Input name="tags" defaultValue={d.tags?.join(", ") ?? ""} placeholder="comma, separated, tags" />
          </div>
          <div>
            <Label>Source of discovery</Label>
            <Input name="source_of_discovery" defaultValue={d.source_of_discovery ?? ""} />
          </div>
          <div>
            <Label>Referral source</Label>
            <Input name="referral_source" defaultValue={d.referral_source ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <Label>Internal notes</Label>
            <Textarea name="notes" defaultValue={d.notes ?? ""} rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
