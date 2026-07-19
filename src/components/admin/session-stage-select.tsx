"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";
import { PRODUCTION_STAGES } from "@/lib/validations/session";
import { titleCase } from "@/lib/utils";
import { updateSessionStageAction } from "@/lib/actions/sessions";
import { useToast } from "@/components/ui/toast";

export function SessionStageSelect({ sessionId, stage }: { sessionId: string; stage: string }) {
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  function onChange(value: string) {
    startTransition(async () => {
      await updateSessionStageAction(sessionId, value);
      push({ tone: "success", title: "Stage updated" });
    });
  }

  return (
    <Select defaultValue={stage} onChange={(e) => onChange(e.target.value)} disabled={pending} className="w-56">
      {PRODUCTION_STAGES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
    </Select>
  );
}
