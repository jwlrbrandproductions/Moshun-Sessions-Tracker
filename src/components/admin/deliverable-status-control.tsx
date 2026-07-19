"use client";

import { StatusSelect } from "@/components/admin/status-select";
import { updateDeliverableStatusAction } from "@/lib/actions/sessions";

const DELIVERABLE_STATUSES = ["not_started", "in_progress", "in_review", "approved", "delivered", "blocked"] as const;

export function DeliverableStatusControl({ deliverableId, status }: { deliverableId: string; status: string }) {
  return (
    <StatusSelect
      value={status}
      options={DELIVERABLE_STATUSES}
      onChange={async (value) => {
        await updateDeliverableStatusAction(deliverableId, value);
      }}
    />
  );
}
