"use client";

import * as React from "react";
import { Instagram, Youtube, Sparkles, Check, RotateCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { contentStatusTone } from "@/lib/badge-tones";
import { titleCase } from "@/lib/utils";
import { updateContentFieldsAction, approveContentAction, regenerateContentAction } from "@/lib/actions/content";
import { useToast } from "@/components/ui/toast";
import type { GeneratedContent, ContentItem } from "@/lib/types/database";
import type { GenerationContext, CaptionTone, CaptionLength } from "@/lib/content-generation/types";

const TONES: CaptionTone[] = ["cinematic", "editorial", "energetic", "emotional", "documentary", "minimal", "promotional"];
const LENGTHS: CaptionLength[] = ["short", "medium", "long"];

export function ContentDraftCard({
  contentItem,
  generatedContent,
  generationContext,
}: {
  contentItem: ContentItem;
  generatedContent: GeneratedContent;
  generationContext: GenerationContext;
}) {
  const [fields, setFields] = React.useState<Record<string, unknown>>(generatedContent.current_fields);
  const [tone, setTone] = React.useState<CaptionTone>((generatedContent.tone as CaptionTone) ?? "cinematic");
  const [length, setLength] = React.useState<CaptionLength>((generatedContent.length as CaptionLength) ?? "medium");
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  const Icon = contentItem.platform === "instagram" ? Instagram : Youtube;

  function updateField(key: string, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    startTransition(async () => {
      await updateContentFieldsAction(generatedContent.id, fields);
      push({ tone: "success", title: "Draft saved" });
    });
  }

  function approve() {
    startTransition(async () => {
      await updateContentFieldsAction(generatedContent.id, fields);
      await approveContentAction(generatedContent.id);
      push({ tone: "success", title: "Content approved" });
    });
  }

  function regenerate() {
    startTransition(async () => {
      await regenerateContentAction(
        generatedContent.id,
        generationContext,
        contentItem.platform as "instagram" | "youtube",
        contentItem.item_key,
        tone,
        length
      );
      push({ tone: "success", title: "Draft regenerated" });
    });
  }

  const fieldEntries = Object.entries(fields).filter(([, v]) => typeof v === "string" || Array.isArray(v));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-primary-light" />
          <CardTitle>{contentItem.title}</CardTitle>
        </div>
        <Badge tone={contentStatusTone[generatedContent.status]}>{titleCase(generatedContent.status)}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={tone} onChange={(e) => setTone(e.target.value as CaptionTone)} className="h-8 text-xs w-36">
            {TONES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </Select>
          <Select value={length} onChange={(e) => setLength(e.target.value as CaptionLength)} className="h-8 text-xs w-28">
            {LENGTHS.map((l) => <option key={l} value={l}>{titleCase(l)}</option>)}
          </Select>
          <Button size="sm" variant="outline" onClick={regenerate} isLoading={pending}>
            <Sparkles className="size-3.5" /> Regenerate
          </Button>
        </div>

        <div className="space-y-3">
          {fieldEntries.map(([key, value]) => (
            <div key={key}>
              <Label className="text-xs">{titleCase(key)}</Label>
              <Textarea
                rows={Array.isArray(value) ? 1 : 2}
                value={Array.isArray(value) ? value.join(", ") : String(value ?? "")}
                onChange={(e) => updateField(key, e.target.value)}
                className="text-sm"
              />
            </div>
          ))}
        </div>

        {generatedContent.generated_by === "template" && (
          <p className="text-[11px] text-muted-foreground">Generated from the built-in template engine (no AI provider configured).</p>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button size="sm" variant="secondary" onClick={save} isLoading={pending}>
            <RotateCw className="size-3.5" /> Save draft
          </Button>
          <Button size="sm" onClick={approve} isLoading={pending}>
            <Check className="size-3.5" /> Approve
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
