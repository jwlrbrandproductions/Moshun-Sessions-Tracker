"use client";

import { useFormContext } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

export function StepCinematic() {
  const { register } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Cinematic introduction</h1>
        <p className="text-sm text-muted mt-1">Help our directors shape the opening visual of your episode.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>How we introduce you</CardTitle>
            <CardDescription>All fields optional — share whatever helps.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>How do you want to be introduced?</Label><Input {...register("cinematic.introduction_style")} /></div>
          <div><Label>Preferred name pronunciation</Label><Input {...register("cinematic.name_pronunciation")} /></div>
          <div className="sm:col-span-2"><Label>Three words that describe you</Label><Input {...register("cinematic.three_words")} placeholder="e.g. Bold, Reflective, Warm" /></div>
          <div><Label>Personal style</Label><Input {...register("cinematic.personal_style")} /></div>
          <div><Label>Visual aesthetic</Label><Input {...register("cinematic.visual_aesthetic")} /></div>
          <div><Label>Favorite colors</Label><Input {...register("cinematic.favorite_colors")} /></div>
          <div><Label>Preferred locations</Label><Input {...register("cinematic.preferred_locations")} /></div>
          <div><Label>Meaningful objects or props</Label><Input {...register("cinematic.meaningful_objects")} /></div>
          <div><Label>Hobbies or interests</Label><Input {...register("cinematic.hobbies_interests")} /></div>
          <div><Label>Neighborhood or city connection</Label><Input {...register("cinematic.neighborhood_connection")} /></div>
          <div className="sm:col-span-2"><Label>What do you want the audience to feel?</Label><Textarea rows={2} {...register("cinematic.desired_audience_feeling")} /></div>
          <div className="sm:col-span-2"><Label>Any visual concepts you already have?</Label><Textarea rows={2} {...register("cinematic.visual_concepts")} /></div>
          <div className="sm:col-span-2"><Label>Wardrobe ideas</Label><Textarea rows={2} {...register("cinematic.wardrobe_ideas")} /></div>
          <div className="sm:col-span-2"><Label>Any visual restrictions?</Label><Textarea rows={2} {...register("cinematic.visual_restrictions")} /></div>
          <div className="sm:col-span-2">
            <Checkbox {...register("cinematic.open_to_creative_direction")} label="I'm open to creative direction from the Moshun Sessions team." />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
