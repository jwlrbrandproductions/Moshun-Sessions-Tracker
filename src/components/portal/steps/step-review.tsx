"use client";

import { useFormContext } from "react-hook-form";
import { Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { PortalFormValues } from "@/lib/validations/portal";
import type { FileRecord } from "@/lib/types/database";

function SummaryRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-4 text-sm py-1.5 border-b border-border/60 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground text-right">{value || "—"}</span>
    </div>
  );
}

export function StepReview({ filesMap, onEditStep }: { filesMap: Record<string, FileRecord>; onEditStep: (stepId: string) => void }) {
  const { register, getValues, formState: { errors } } = useFormContext<PortalFormValues>();
  const v = getValues();
  const e = errors.review;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Final review &amp; submission</h1>
        <p className="text-sm text-muted mt-1">Double check everything below before you submit.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <CardTitle>Artist information</CardTitle>
            <Button type="button" size="sm" variant="ghost" onClick={() => onEditStep("artist-info")}><Pencil className="size-3.5" /> Edit</Button>
          </div>
        </CardHeader>
        <CardContent>
          <SummaryRow label="Artist name" value={v.artist_info.artist_name} />
          <SummaryRow label="Email" value={v.artist_info.email} />
          <SummaryRow label="City" value={[v.artist_info.city, v.artist_info.state].filter(Boolean).join(", ")} />
          <SummaryRow label="Genre" value={v.artist_info.genre} />
          <SummaryRow label="Instagram" value={v.social_links.instagram} />
          <SummaryRow label="Spotify" value={v.social_links.spotify} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <CardTitle>Performance song</CardTitle>
            <Button type="button" size="sm" variant="ghost" onClick={() => onEditStep("song")}><Pencil className="size-3.5" /> Edit</Button>
          </div>
        </CardHeader>
        <CardContent>
          <SummaryRow label="Song title" value={v.song.title} />
          <SummaryRow label="Performance track" value={v.uploads.performance_track_file_id ? filesMap[v.uploads.performance_track_file_id]?.file_name : undefined} />
          <SummaryRow label="Profile photo" value={v.uploads.profile_image_file_id ? filesMap[v.uploads.profile_image_file_id]?.file_name : undefined} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <CardTitle>Logistics</CardTitle>
            <Button type="button" size="sm" variant="ghost" onClick={() => onEditStep("logistics")}><Pencil className="size-3.5" /> Edit</Button>
          </div>
        </CardHeader>
        <CardContent>
          <SummaryRow label="Preferred dates" value={v.logistics.preferred_dates?.join(", ")} />
          <SummaryRow label="Guests" value={String(v.logistics.guest_count ?? 0)} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 space-y-3">
          <Checkbox {...register("review.confirmed_name_spelling")} label="I confirm the spelling of my artist name is correct." />
          <Checkbox {...register("review.confirmed_song_title")} label="I confirm my song title is correct." />
          <Checkbox {...register("review.confirmed_socials")} label="I confirm my social handles are correct." />
          <Checkbox {...register("review.confirmed_credits")} label="I confirm all credits and uploaded files are correct." />
          <FieldError>{e?.confirmed_name_spelling?.message || e?.confirmed_song_title?.message || e?.confirmed_socials?.message || e?.confirmed_credits?.message}</FieldError>
        </CardContent>
      </Card>
    </div>
  );
}
