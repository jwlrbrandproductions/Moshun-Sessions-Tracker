"use client";

import { Trash2 } from "lucide-react";
import { deleteContentTemplateAction } from "@/lib/actions/templates";

export function ContentTemplateDeleteButton({ id }: { id: string }) {
  return (
    <button
      onClick={() => {
        if (confirm("Delete this template?")) deleteContentTemplateAction(id);
      }}
      className="text-muted hover:text-danger"
    >
      <Trash2 className="size-3.5" />
    </button>
  );
}
