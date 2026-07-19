"use client";

import { useFormContext } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, FieldHint } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

export function StepPromo() {
  const { register } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Promotional information</h1>
        <p className="text-sm text-muted mt-1">This shapes the captions and links we build around your episode.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>What we&apos;re promoting</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Current release being promoted</Label><Input {...register("promo.current_release")} /></div>
          <div><Label>Upcoming release date</Label><Input type="date" {...register("promo.upcoming_release_date")} /></div>
          <div className="sm:col-span-2"><Label>Call to action</Label><Input {...register("promo.call_to_action")} placeholder="e.g. Stream now, Pre-save today…" /></div>
          <div><Label>Preferred streaming link</Label><Input {...register("promo.streaming_link")} /></div>
          <div><Label>Presave link</Label><Input {...register("promo.presave_link")} /></div>
          <div><Label>Merch link</Label><Input {...register("promo.merch_link")} /></div>
          <div><Label>Ticket link</Label><Input {...register("promo.ticket_link")} /></div>
          <div className="sm:col-span-2"><Label>Upcoming show information</Label><Textarea rows={2} {...register("promo.upcoming_show_info")} /></div>
          <div className="sm:col-span-2"><Label>Mailing list link</Label><Input {...register("promo.mailing_list_link")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tagging &amp; credits</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Hashtags you commonly use</Label>
            <Input {...register("promo.common_hashtags")} placeholder="#tag1 #tag2" />
            <FieldHint>Space or comma separated.</FieldHint>
          </div>
          <div><Label>Fan community name (optional)</Label><Input {...register("promo.fan_community_name")} /></div>
          <div>
            <Label>Preferred handles to tag</Label>
            <Input {...register("promo.handles_to_tag")} placeholder="@handle1 @handle2" />
          </div>
          <div>
            <Label>Accounts to include as collaborators</Label>
            <Input {...register("promo.collaborator_accounts")} placeholder="@handle1 @handle2" />
          </div>
          <div><Label>Management or label accounts to tag</Label><Input {...register("promo.management_label_accounts")} /></div>
          <div><Label>Required credits</Label><Input {...register("promo.required_credits")} /></div>
          <div><Label>Sponsor restrictions</Label><Input {...register("promo.sponsor_restrictions")} /></div>
          <div><Label>Brand conflicts</Label><Input {...register("promo.brand_conflicts")} /></div>
        </CardContent>
      </Card>
    </div>
  );
}
