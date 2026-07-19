"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, Save, Loader2 } from "lucide-react";
import { portalFormSchema, type PortalFormValues } from "@/lib/validations/portal";
import { WIZARD_STEPS } from "@/lib/portal-steps";
import { buildDefaultValues } from "@/lib/portal-defaults";
import { saveSectionAction, markFormStartedAction, submitPortalAction } from "@/lib/actions/portal";
import { PortalHeader } from "@/components/portal/portal-header";
import { StepWelcome } from "@/components/portal/steps/step-welcome";
import { StepTerms } from "@/components/portal/steps/step-terms";
import { StepArtistInfo } from "@/components/portal/steps/step-artist-info";
import { StepSong } from "@/components/portal/steps/step-song";
import { StepCinematic } from "@/components/portal/steps/step-cinematic";
import { StepConversation } from "@/components/portal/steps/step-conversation";
import { StepLogistics } from "@/components/portal/steps/step-logistics";
import { StepPromo } from "@/components/portal/steps/step-promo";
import { StepDeliverables } from "@/components/portal/steps/step-deliverables";
import { StepReview } from "@/components/portal/steps/step-review";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { Artist, ArtistSubmission, Agreement, InterviewQuestion, FileRecord, AppSettings, SubmissionSection } from "@/lib/types/database";

export function PortalWizard({
  token,
  artist,
  submission,
  sections,
  agreement,
  questions,
  settings,
  initialFiles,
  welcomeMessage,
}: {
  token: string;
  artist: Artist | null;
  submission: ArtistSubmission;
  sections: SubmissionSection[];
  agreement: Agreement | null;
  questions: InterviewQuestion[];
  settings: AppSettings | null;
  initialFiles: FileRecord[];
  welcomeMessage?: string | null;
}) {
  const router = useRouter();
  const { push } = useToast();

  const startIndex = React.useMemo(() => {
    const idx = WIZARD_STEPS.findIndex((s) => s.sections.includes(submission.current_step));
    return idx >= 0 ? idx : 0;
  }, [submission.current_step]);

  const [stepIndex, setStepIndex] = React.useState(startIndex);
  const [filesMap, setFilesMap] = React.useState<Record<string, FileRecord>>(
    Object.fromEntries(initialFiles.map((f) => [f.id, f]))
  );
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const startedRef = React.useRef(false);

  const methods = useForm<PortalFormValues>({
    resolver: zodResolver(portalFormSchema),
    defaultValues: buildDefaultValues(artist, sections, questions),
    mode: "onSubmit",
  });

  React.useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      void markFormStartedAction(token, submission.id);
    }
  }, [token, submission.id]);

  const step = WIZARD_STEPS[stepIndex];

  async function persistStep(sections: PortalFormValues, keys: (keyof PortalFormValues)[]) {
    await Promise.all(
      keys.map((key) => saveSectionAction(token, submission.id, key, sections[key] as Record<string, unknown>))
    );
  }

  async function handleNext() {
    const valid = await methods.trigger(step.sections);
    if (!valid) {
      push({ tone: "error", title: "A few things need attention", description: "Check the highlighted fields before continuing." });
      return;
    }
    setIsSaving(true);
    try {
      await persistStep(methods.getValues(), step.sections);
      if (stepIndex < WIZARD_STEPS.length - 1) {
        setStepIndex((i) => i + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      push({ tone: "error", title: "Could not save your progress", description: "Please try again." });
    } finally {
      setIsSaving(false);
    }
  }

  function handleBack() {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleSaveAndExit() {
    setIsSaving(true);
    try {
      await persistStep(methods.getValues(), step.sections);
      push({ tone: "success", title: "Progress saved", description: "Return to this link anytime to pick up where you left off." });
    } finally {
      setIsSaving(false);
    }
  }

  function goToStep(stepId: string) {
    const idx = WIZARD_STEPS.findIndex((s) => s.id === stepId);
    if (idx >= 0) {
      setStepIndex(idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleFinalSubmit() {
    const valid = await methods.trigger();
    if (!valid) {
      push({ tone: "error", title: "A few things need attention", description: "Check every step for missing required fields." });
      return;
    }
    setIsSubmitting(true);
    try {
      await persistStep(methods.getValues(), step.sections);
      await submitPortalAction(token, submission.id);
      router.push(`/artist-portal/${token}/status`);
    } catch {
      push({ tone: "error", title: "Submission failed", description: "Please try again in a moment." });
      setIsSubmitting(false);
    }
  }

  const isLastStep = stepIndex === WIZARD_STEPS.length - 1;

  return (
    <FormProvider {...methods}>
      <div className="min-h-screen pb-28">
        <PortalHeader
          logoUrl={settings?.brand.logoUrl}
          artistName={artist?.artist_name}
          stepLabel={step.shortLabel}
          stepIndex={stepIndex}
          totalSteps={WIZARD_STEPS.length}
          estimatedMinutes={settings?.portal.estimatedCompletionMinutes ?? 25}
        />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in-up" key={step.id}>
          {step.id === "welcome" && <StepWelcome artistName={artist?.artist_name} welcomeMessage={welcomeMessage ?? settings?.portal.welcomeMessage} />}
          {step.id === "terms" && <StepTerms agreement={agreement} />}
          {step.id === "artist-info" && <StepArtistInfo />}
          {step.id === "song" && (
            <StepSong
              token={token}
              submissionId={submission.id}
              filesMap={filesMap}
              onFileUploaded={(file) => setFilesMap((prev) => ({ ...prev, [file.id]: file }))}
              maxSizeMb={settings?.uploads.maxFileSizeMb ?? 300}
            />
          )}
          {step.id === "cinematic" && <StepCinematic />}
          {step.id === "conversation" && <StepConversation questions={questions} />}
          {step.id === "logistics" && <StepLogistics />}
          {step.id === "promo" && <StepPromo />}
          {step.id === "deliverables" && <StepDeliverables />}
          {step.id === "review" && <StepReview filesMap={filesMap} onEditStep={goToStep} />}
        </div>

        <div className="fixed bottom-0 inset-x-0 border-t border-border bg-background/95 backdrop-blur-md">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <Button type="button" variant="ghost" onClick={handleBack} disabled={stepIndex === 0}>
              <ChevronLeft className="size-4" /> Back
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleSaveAndExit} isLoading={isSaving}>
              <Save className="size-3.5" /> Save &amp; continue later
            </Button>
            {isLastStep ? (
              <Button type="button" onClick={handleFinalSubmit} isLoading={isSubmitting}>
                Submit my portal
              </Button>
            ) : (
              <Button type="button" onClick={handleNext} isLoading={isSaving}>
                Continue <ChevronRight className="size-4" />
              </Button>
            )}
          </div>
        </div>

        {isSubmitting && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3 text-center">
              <Loader2 className="size-8 animate-spin text-primary-light" />
              <p className="text-sm text-muted">Submitting your Moshun Sessions portal…</p>
            </div>
          </div>
        )}
      </div>
    </FormProvider>
  );
}
