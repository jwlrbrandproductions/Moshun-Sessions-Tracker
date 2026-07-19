"use client";

import { useFormContext } from "react-hook-form";
import { Sparkles, Send, ClipboardCheck, SearchCheck, CalendarClock, Wand2, Video, Eye, UploadCloud, Megaphone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";

const TIMELINE = [
  { icon: Send, label: "Invitation" },
  { icon: ClipboardCheck, label: "Artist submission" },
  { icon: SearchCheck, label: "Moshun Sessions review" },
  { icon: CalendarClock, label: "Scheduling" },
  { icon: Wand2, label: "Pre-production" },
  { icon: Video, label: "Shoot day" },
  { icon: Sparkles, label: "Editing" },
  { icon: Eye, label: "Artist review" },
  { icon: UploadCloud, label: "Publishing" },
  { icon: Megaphone, label: "Promotion" },
];

export function StepWelcome({ artistName, welcomeMessage }: { artistName?: string | null; welcomeMessage?: string }) {
  const { register, formState: { errors } } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground text-glow">
          {artistName ? `Welcome, ${artistName.split(" ")[0]}.` : "Welcome to Moshun Sessions."}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
          {welcomeMessage ||
            "Moshun Sessions is a cinematic performance series that captures artists at pivotal moments in their story. We're excited to bring your sound and your story to life."}
        </p>
      </div>

      <div className="aspect-video w-full rounded-2xl border border-dashed border-border bg-surface/60 flex items-center justify-center text-muted-foreground text-sm">
        Welcome video placeholder
      </div>

      <Card>
        <CardContent className="p-5 space-y-3 text-sm text-muted leading-relaxed">
          <p><span className="text-foreground font-medium">What Moshun Sessions is: </span>a curated performance and interview series pairing artists with a cinematic production team.</p>
          <p><span className="text-foreground font-medium">Why you were invited: </span>your sound, story, and moment stood out to our team.</p>
          <p><span className="text-foreground font-medium">What your session includes: </span>a live performance recording, a cinematic introduction, and a Moshun Conversation interview.</p>
          <p><span className="text-foreground font-medium">What you&apos;ll receive: </span>a fully produced episode plus a set of deliverables built for your own channels.</p>
          <p><span className="text-foreground font-medium">What you&apos;re responsible for: </span>accurate information, your performance track, and honoring the shoot schedule.</p>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">How it works</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {TIMELINE.map((step, i) => (
            <div key={step.label} className="flex flex-col items-center text-center gap-1.5 rounded-xl border border-border bg-surface p-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary-light text-xs font-semibold">{i + 1}</div>
              <step.icon className="size-4 text-muted-foreground" />
              <p className="text-[11px] text-muted leading-tight">{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      <Card className="p-4">
        <Checkbox
          {...register("welcome.reviewed_process")}
          label="I've reviewed the Moshun Sessions process and I'm ready to continue."
        />
        <FieldError>{errors.welcome?.reviewed_process?.message}</FieldError>
      </Card>
    </div>
  );
}
