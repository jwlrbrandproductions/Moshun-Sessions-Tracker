"use client";

import * as React from "react";
import { CheckCircle2, XCircle, MessageSquareWarning, UserCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { updateReviewStatusAction, assignReviewerAction } from "@/lib/actions/submissions";
import type { ArtistSubmission, TeamMember } from "@/lib/types/database";

export function SubmissionReviewPanel({ submission, teamMembers }: { submission: ArtistSubmission; teamMembers: TeamMember[] }) {
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  function approve() {
    startTransition(async () => {
      await updateReviewStatusAction(submission.id, "approved", "approved");
      push({ tone: "success", title: "Submission approved" });
    });
  }
  function requestChanges() {
    startTransition(async () => {
      await updateReviewStatusAction(submission.id, "changes_requested", "additional_info_requested");
      push({ tone: "info", title: "Changes requested" });
    });
  }
  function decline() {
    if (!confirm("Decline this submission?")) return;
    startTransition(async () => {
      await updateReviewStatusAction(submission.id, "declined");
      push({ tone: "info", title: "Submission declined" });
    });
  }
  function assign(id: string) {
    startTransition(async () => {
      await assignReviewerAction(submission.id, id);
      push({ tone: "success", title: "Reviewer assigned" });
    });
  }

  return (
    <Card className="p-4 flex flex-wrap items-center gap-2 justify-between">
      <div className="flex items-center gap-2">
        <UserCheck className="size-4 text-muted-foreground" />
        <Select
          defaultValue={submission.assigned_reviewer_id ?? ""}
          onChange={(e) => assign(e.target.value)}
          className="h-9 w-48 text-sm"
        >
          <option value="">Unassigned</option>
          {teamMembers.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={requestChanges} isLoading={pending}>
          <MessageSquareWarning className="size-3.5" /> Request changes
        </Button>
        <Button size="sm" variant="danger" onClick={decline} isLoading={pending}>
          <XCircle className="size-3.5" /> Decline
        </Button>
        <Button size="sm" onClick={approve} isLoading={pending}>
          <CheckCircle2 className="size-3.5" /> Approve artist
        </Button>
      </div>
    </Card>
  );
}
