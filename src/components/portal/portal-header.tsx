import { Logo } from "@/components/ui/logo";
import { Progress } from "@/components/ui/progress";

export function PortalHeader({
  logoUrl,
  artistName,
  stepLabel,
  stepIndex,
  totalSteps,
  estimatedMinutes,
}: {
  logoUrl?: string | null;
  artistName?: string | null;
  stepLabel: string;
  stepIndex: number;
  totalSteps: number;
  estimatedMinutes?: number;
}) {
  const percent = ((stepIndex + 1) / totalSteps) * 100;
  return (
    <div className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between gap-3">
          <Logo src={logoUrl} size="sm" />
          {artistName && <span className="text-xs sm:text-sm text-muted">Hi, {artistName.split(" ")[0]}</span>}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>Step {stepIndex + 1} of {totalSteps} · {stepLabel}</span>
          {estimatedMinutes && <span>~{estimatedMinutes} min total</span>}
        </div>
        <Progress value={percent} className="mt-2" />
      </div>
    </div>
  );
}
