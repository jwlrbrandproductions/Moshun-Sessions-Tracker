"use client";

import { useFormContext } from "react-hook-form";
import { Instagram, Youtube, Gift, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

const INSTAGRAM_ITEMS = [
  "Cinematic artist introduction", "Song performance post", "Moshun Conversation post or clip",
  "Story clips", "Behind-the-scenes content", "Artist tagging", "Collaboration invitation where appropriate",
];
const YOUTUBE_ITEMS = [
  "Full Moshun Sessions episode", "Performance-only video", "Cinematic introduction and conversation video",
  "YouTube Shorts", "Custom thumbnail", "Description and artist links",
];
const ARTIST_DELIVERY_ITEMS = [
  "Final performance video", "Vertical performance clip", "Cinematic introduction", "Interview clips",
  "Promotional photos if captured", "Thumbnail", "Approved download links",
];
const RESPONSIBILITIES = [
  "Arrive on time and prepared", "Provide accurate information", "Submit final song files before the deadline",
  "Share and promote the released content", "Tag Moshun Sessions", "Accept collaboration invitations when agreed",
  "Communicate scheduling issues promptly", "Use only the approved final content", "Credit Moshun Sessions when reposting",
];

function ChecklistCard({ icon: Icon, title, items }: { icon: typeof Instagram; title: string; items: string[] }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-primary-light" />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1.5 text-sm text-muted">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 size-1 rounded-full bg-primary shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function StepDeliverables() {
  const { register, formState: { errors } } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">What you&apos;ll receive — and what we ask of you</h1>
        <p className="text-sm text-muted mt-1">The standard Moshun Sessions package.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ChecklistCard icon={Instagram} title="Instagram" items={INSTAGRAM_ITEMS} />
        <ChecklistCard icon={Youtube} title="YouTube" items={YOUTUBE_ITEMS} />
        <ChecklistCard icon={Gift} title="Artist delivery" items={ARTIST_DELIVERY_ITEMS} />
      </div>

      <ChecklistCard icon={ClipboardList} title="What we ask from the artist" items={RESPONSIBILITIES} />

      <Card className="p-4">
        <Checkbox
          {...register("deliverables.acknowledged")}
          label="I understand the standard Moshun Sessions deliverables and my responsibilities as an artist."
        />
        <FieldError>{errors.deliverables?.acknowledged?.message}</FieldError>
      </Card>
    </div>
  );
}
