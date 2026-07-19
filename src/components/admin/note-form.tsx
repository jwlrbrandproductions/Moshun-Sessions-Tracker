"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";

export function NoteForm({ action }: { action: (body: string, isPrivate: boolean) => Promise<void> }) {
  const [body, setBody] = React.useState("");
  const [isPrivate, setIsPrivate] = React.useState(true);
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  function submit() {
    if (!body.trim()) return;
    startTransition(async () => {
      await action(body, isPrivate);
      setBody("");
      push({ tone: "success", title: "Note added" });
    });
  }

  return (
    <div className="space-y-2">
      <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add an internal note…" rows={2} />
      <div className="flex items-center justify-between">
        <Checkbox checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} label="Private (team only)" />
        <Button size="sm" onClick={submit} isLoading={pending} disabled={!body.trim()}>Add note</Button>
      </div>
    </div>
  );
}
