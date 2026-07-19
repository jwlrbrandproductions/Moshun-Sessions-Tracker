"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label, FieldHint } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

function ListField({ name, label, placeholder }: { name: "logistics.preferred_dates" | "logistics.unavailable_dates" | "logistics.preferred_days_of_week"; label: string; placeholder: string }) {
  const { control } = useFormContext<PortalFormValues>();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div>
          <Label>{label}</Label>
          <Textarea
            rows={2}
            placeholder={placeholder}
            value={(field.value ?? []).join(", ")}
            onChange={(e) => field.onChange(e.target.value.split(",").map((v) => v.trim()).filter(Boolean))}
          />
          <FieldHint>Separate multiple entries with commas.</FieldHint>
        </div>
      )}
    />
  );
}

export function StepLogistics() {
  const { register } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Logistics &amp; availability</h1>
        <p className="text-sm text-muted mt-1">Help our production team schedule your shoot.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Availability</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ListField name="logistics.preferred_dates" label="Preferred shoot dates" placeholder="e.g. Aug 12, Aug 14" />
          <ListField name="logistics.preferred_days_of_week" label="Preferred days of the week" placeholder="e.g. Tuesday, Thursday" />
          <div><Label>Preferred times</Label><Input {...register("logistics.preferred_times")} placeholder="Mornings, afternoons, evenings…" /></div>
          <ListField name="logistics.unavailable_dates" label="Dates you're unavailable" placeholder="e.g. Aug 20-25" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Travel &amp; access</CardTitle>
            <CardDescription />
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Travel limitations</Label><Input {...register("logistics.travel_limitations")} /></div>
          <div><Label>Transportation method</Label><Input {...register("logistics.transportation_method")} /></div>
          <div><Label>Parking needs</Label><Input {...register("logistics.parking_needs")} /></div>
          <div><Label>Accessibility needs</Label><Input {...register("logistics.accessibility_needs")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Guests &amp; crew</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Number of guests</Label><Input type="number" min={0} {...register("logistics.guest_count")} /></div>
          <div><Label>Guest names (optional)</Label><Input {...register("logistics.guest_names")} /></div>
          <div><Label>Wardrobe changes</Label><Input type="number" min={0} {...register("logistics.wardrobe_changes")} /></div>
          <div className="flex flex-col gap-2 justify-center">
            <Checkbox {...register("logistics.makeup_artist_attending")} label="Makeup artist attending" />
            <Checkbox {...register("logistics.manager_attending")} label="Manager attending" />
            <Checkbox {...register("logistics.photographer_attending")} label="Own photographer/videographer attending" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Additional details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Dietary restrictions</Label><Input {...register("logistics.dietary_restrictions")} /></div>
          <div><Label>Emergency contact</Label><Input {...register("logistics.emergency_contact")} /></div>
          <div className="sm:col-span-2"><Label>Special accommodations</Label><Textarea rows={2} {...register("logistics.special_accommodations")} /></div>
          <div className="sm:col-span-2"><Label>Scheduling notes</Label><Textarea rows={2} {...register("logistics.scheduling_notes")} /></div>
        </CardContent>
      </Card>
    </div>
  );
}
