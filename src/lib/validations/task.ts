import { z } from "zod";

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const TASK_STATUSES = ["todo", "in_progress", "done", "blocked"] as const;

export const taskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  category: z.string().optional().or(z.literal("")),
  due_date: z.string().optional().or(z.literal("")),
  priority: z.enum(TASK_PRIORITIES),
  notes: z.string().optional().or(z.literal("")),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
