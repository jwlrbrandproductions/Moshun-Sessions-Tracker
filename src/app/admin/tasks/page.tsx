import { ListTodo } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TaskStatusControl } from "@/components/admin/task-status-control";
import { createTaskAction } from "@/lib/actions/tasks";
import { TASK_PRIORITIES } from "@/lib/validations/task";
import { taskPriorityTone } from "@/lib/badge-tones";
import { titleCase, formatDate } from "@/lib/utils";
import type { Task } from "@/lib/types/database";

export default async function TasksPage() {
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .is("deleted_at", null)
    .order("due_date", { ascending: true, nullsFirst: false });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Tasks</h1>
        <p className="text-sm text-muted mt-1">Production and operations checklist across every artist and session.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Add a task</CardTitle></CardHeader>
        <CardContent>
          <form action={createTaskAction} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <Label>Title</Label>
              <Input name="title" required />
            </div>
            <div>
              <Label>Category</Label>
              <Input name="category" placeholder="scheduling, editing…" />
            </div>
            <div>
              <Label>Due date</Label>
              <Input type="date" name="due_date" />
            </div>
            <div>
              <Label>Priority</Label>
              <Select name="priority" defaultValue="medium">
                {TASK_PRIORITIES.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Notes</Label>
              <Input name="notes" />
            </div>
            <Button type="submit">Add task</Button>
          </form>
        </CardContent>
      </Card>

      {tasks && tasks.length > 0 ? (
        <div className="space-y-2">
          {(tasks as Task[]).map((t) => (
            <Card key={t.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-foreground">{t.title}</p>
                    <Badge tone={taskPriorityTone[t.priority]}>{titleCase(t.priority)}</Badge>
                    {t.category && <Badge tone="muted">{t.category}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Due {formatDate(t.due_date)}</p>
                </div>
                <TaskStatusControl taskId={t.id} status={t.status} />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={ListTodo} title="No tasks yet" description="Tasks created from submissions and sessions will appear here too." />
      )}
    </div>
  );
}
