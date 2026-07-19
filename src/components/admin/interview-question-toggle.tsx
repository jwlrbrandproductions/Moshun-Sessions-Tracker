"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { toggleInterviewQuestionAction } from "@/lib/actions/templates";

export function InterviewQuestionToggle({ id, isActive }: { id: string; isActive: boolean }) {
  return (
    <Checkbox
      defaultChecked={isActive}
      onChange={(e) => toggleInterviewQuestionAction(id, e.target.checked)}
      label={<span className="text-xs text-muted">Active</span>}
    />
  );
}
