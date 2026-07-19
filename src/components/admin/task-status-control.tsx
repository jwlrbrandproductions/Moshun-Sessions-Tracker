"use client";

import { StatusSelect } from "@/components/admin/status-select";
import { updateTaskStatusAction } from "@/lib/actions/sessions";

const TASK_STATUSES = ["todo", "in_progress", "done", "blocked"] as const;

export function TaskStatusControl({ taskId, status }: { taskId: string; status: string }) {
  return (
    <StatusSelect
      value={status}
      options={TASK_STATUSES}
      onChange={async (value) => {
        await updateTaskStatusAction(taskId, value);
      }}
    />
  );
}
