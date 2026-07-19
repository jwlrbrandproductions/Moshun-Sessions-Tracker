"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FieldHint } from "@/components/ui/label";
import { updateAgreementSectionsAction } from "@/lib/actions/templates";
import { useToast } from "@/components/ui/toast";
import type { AgreementSection } from "@/lib/types/database";

export function AgreementEditor({ agreementId, sections }: { agreementId: string; sections: AgreementSection[] }) {
  const [value, setValue] = React.useState(JSON.stringify(sections, null, 2));
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  function save() {
    startTransition(async () => {
      try {
        await updateAgreementSectionsAction(agreementId, value);
        push({ tone: "success", title: "Terms updated" });
      } catch (err) {
        push({ tone: "error", title: "Could not save", description: err instanceof Error ? err.message : undefined });
      }
    });
  }

  return (
    <div>
      <Textarea value={value} onChange={(e) => setValue(e.target.value)} rows={16} className="font-mono text-xs" />
      <FieldHint>
        Edit as JSON: an array of {"{ key, title, body, requires_acknowledgment }"}. This is the working draft artists sign
        during onboarding — have it reviewed by an attorney before treating it as a binding agreement.
      </FieldHint>
      <Button size="sm" className="mt-3" onClick={save} isLoading={pending}>Save terms</Button>
    </div>
  );
}
