"use client";

import { useFormContext } from "react-hook-form";
import { Printer } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { PortalFormValues } from "@/lib/validations/portal";
import type { Agreement } from "@/lib/types/database";

export function StepTerms({ agreement }: { agreement: Agreement | null }) {
  const { register, formState: { errors } } = useFormContext<PortalFormValues>();

  if (!agreement) {
    return <p className="text-sm text-muted">Terms are being finalized by the Moshun Sessions team. Please check back shortly.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{agreement.title}</h1>
          <p className="text-xs text-muted-foreground mt-1">Version {agreement.version}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => window.print()}>
          <Printer className="size-3.5" /> Print
        </Button>
      </div>

      <p className="text-xs text-muted bg-surface-elevated border border-border rounded-xl p-3">{agreement.legal_disclaimer}</p>

      <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 rounded-2xl border border-border p-4 bg-surface/50">
        {agreement.sections.map((section) => (
          <div key={section.key} className="border-b border-border last:border-0 pb-4 last:pb-0">
            <h3 className="text-sm font-medium text-foreground">{section.title}</h3>
            <p className="text-sm text-muted mt-1 leading-relaxed">{section.body}</p>
            {section.requires_acknowledgment && (
              <div className="mt-2">
                <Checkbox
                  {...register(`terms.acknowledgments.${section.key}`)}
                  label={<span className="text-xs">I acknowledge and agree to this section.</span>}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <FieldError>{errors.terms?.acknowledgments?.message as string | undefined}</FieldError>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label required>Full legal name</Label>
              <Input {...register("terms.full_legal_name")} placeholder="Jordan A. Rivera" />
              <FieldError>{errors.terms?.full_legal_name?.message}</FieldError>
            </div>
            <div>
              <Label required>Electronic signature</Label>
              <Input {...register("terms.signature_text")} placeholder="Type your full name" className="font-serif italic" />
              <FieldError>{errors.terms?.signature_text?.message}</FieldError>
            </div>
          </div>
          <Checkbox
            {...register("terms.consent_given")}
            label="I consent to sign this agreement electronically and confirm the information above is accurate."
          />
          <FieldError>{errors.terms?.consent_given?.message}</FieldError>
        </CardContent>
      </Card>
    </div>
  );
}
