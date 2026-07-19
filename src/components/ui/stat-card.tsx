import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  tone = "primary",
  className,
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { value: number; label?: string };
  tone?: "primary" | "success" | "warning" | "danger" | "muted";
  className?: string;
}) {
  const toneClass = {
    primary: "text-primary-light bg-primary/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
    danger: "text-danger bg-danger/10",
    muted: "text-muted bg-surface-elevated",
  }[tone];

  return (
    <Card className={cn("p-5 hover:border-border-strong transition-colors", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wide">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className={cn("flex size-9 items-center justify-center rounded-lg", toneClass)}>
            <Icon className="size-4.5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          {trend.value >= 0 ? (
            <ArrowUpRight className="size-3.5 text-success" />
          ) : (
            <ArrowDownRight className="size-3.5 text-danger" />
          )}
          <span className={trend.value >= 0 ? "text-success" : "text-danger"}>
            {Math.abs(trend.value)}%
          </span>
          {trend.label && <span className="text-muted">{trend.label}</span>}
        </div>
      )}
    </Card>
  );
}
