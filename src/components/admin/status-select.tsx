"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { titleCase } from "@/lib/utils";

export function StatusSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  const [pending, setPending] = React.useState(false);

  return (
    <select
      value={value}
      disabled={pending}
      onChange={async (e) => {
        setPending(true);
        try {
          await onChange(e.target.value);
        } finally {
          setPending(false);
        }
      }}
      className="text-xs rounded-full border border-border bg-surface px-2 py-1 text-foreground outline-none focus:border-primary"
    >
      {options.map((o) => (
        <option key={o} value={o}>{titleCase(o)}</option>
      ))}
    </select>
  );
}

export function StatusBadgeStatic({ value, tone }: { value: string; tone: "default" | "primary" | "success" | "warning" | "danger" | "info" | "muted" }) {
  return <Badge tone={tone}>{titleCase(value)}</Badge>;
}
