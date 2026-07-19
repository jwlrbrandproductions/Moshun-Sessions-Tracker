"use client";

import { useFormContext } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, FieldError } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

export function StepArtistInfo() {
  const { register, formState: { errors } } = useFormContext<PortalFormValues>();
  const e = errors.artist_info;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Tell us about you</h1>
        <p className="text-sm text-muted mt-1">This populates your Moshun Sessions profile and episode copy.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Identity</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Artist name</Label>
            <Input {...register("artist_info.artist_name")} />
            <FieldError>{e?.artist_name?.message}</FieldError>
          </div>
          <div>
            <Label>Legal name</Label>
            <Input {...register("artist_info.legal_name")} />
          </div>
          <div>
            <Label>Pronouns (optional)</Label>
            <Input {...register("artist_info.pronouns")} placeholder="she/her, he/him, they/them" />
          </div>
          <div>
            <Label>Preferred contact method</Label>
            <Input {...register("artist_info.preferred_contact_method")} placeholder="Email, phone, Instagram DM…" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Email</Label>
            <Input type="email" {...register("artist_info.email")} />
            <FieldError>{e?.email?.message}</FieldError>
          </div>
          <div><Label>Phone</Label><Input {...register("artist_info.phone")} /></div>
          <div><Label>City</Label><Input {...register("artist_info.city")} /></div>
          <div><Label>State</Label><Input {...register("artist_info.state")} /></div>
          <div><Label>Country</Label><Input {...register("artist_info.country")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Sound &amp; story</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Genre</Label><Input {...register("artist_info.genre")} /></div>
          <div><Label>Subgenre</Label><Input {...register("artist_info.subgenre")} /></div>
          <div className="sm:col-span-2"><Label>Short biography</Label><Textarea rows={2} {...register("artist_info.short_biography")} /></div>
          <div className="sm:col-span-2"><Label>Full biography</Label><Textarea rows={4} {...register("artist_info.biography")} /></div>
          <div className="sm:col-span-2"><Label>How would you describe your sound?</Label><Textarea rows={2} {...register("artist_info.sound_description")} /></div>
          <div className="sm:col-span-2"><Label>Primary influences</Label><Textarea rows={2} {...register("artist_info.primary_influences")} /></div>
          <div className="sm:col-span-2"><Label>Career highlights</Label><Textarea rows={2} {...register("artist_info.career_highlights")} /></div>
          <div className="sm:col-span-2"><Label>What are your current goals?</Label><Textarea rows={2} {...register("artist_info.current_goals")} /></div>
          <div><Label>Upcoming releases</Label><Textarea rows={2} {...register("artist_info.upcoming_releases")} /></div>
          <div><Label>Upcoming performances</Label><Textarea rows={2} {...register("artist_info.upcoming_performances")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Representation</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Management status</Label><Input {...register("artist_info.management_status")} placeholder="Independent, signed, seeking…" /></div>
          <div><Label>Manager name</Label><Input {...register("artist_info.manager_name")} /></div>
          <div><Label>Manager email</Label><Input {...register("artist_info.manager_email")} /></div>
          <div><Label>Booking contact</Label><Input {...register("artist_info.booking_contact")} /></div>
          <div><Label>Publicist contact</Label><Input {...register("artist_info.publicist_contact")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Social &amp; streaming links</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Instagram</Label><Input {...register("social_links.instagram")} placeholder="@yourhandle" /></div>
          <div><Label>TikTok</Label><Input {...register("social_links.tiktok")} placeholder="@yourhandle" /></div>
          <div><Label>YouTube</Label><Input {...register("social_links.youtube")} /></div>
          <div><Label>Spotify</Label><Input {...register("social_links.spotify")} /></div>
          <div><Label>Apple Music</Label><Input {...register("social_links.apple_music")} /></div>
          <div><Label>SoundCloud (optional)</Label><Input {...register("social_links.soundcloud")} /></div>
          <div className="sm:col-span-2"><Label>Website</Label><Input {...register("social_links.website")} /></div>
          <div className="sm:col-span-2"><Label>Other relevant links</Label><Textarea rows={2} {...register("social_links.other_links")} /></div>
        </CardContent>
      </Card>
    </div>
  );
}
