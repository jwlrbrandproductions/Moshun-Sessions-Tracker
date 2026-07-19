"use client";

import { useFormContext } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { PortalFormValues } from "@/lib/validations/portal";
import type { InterviewQuestion } from "@/lib/types/database";

export function StepConversation({ questions }: { questions: InterviewQuestion[] }) {
  const { register } = useFormContext<PortalFormValues>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">The Moshun Conversation</h1>
        <p className="text-sm text-muted mt-1">
          A few prompts to help you prepare for your on-camera conversation. Short answers are perfectly fine.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-5">
          {questions.map((q) => (
            <div key={q.id}>
              <Label>{q.question_text}</Label>
              <Textarea rows={2} {...register(`conversation.answers.${q.question_text}`)} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Interview boundaries</CardTitle>
            <CardDescription>Help our interviewer prepare thoughtfully.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label>Anything you don&apos;t want discussed?</Label><Textarea rows={2} {...register("conversation.topics_to_avoid")} /></div>
          <div><Label>Anything you especially want covered?</Label><Textarea rows={2} {...register("conversation.topics_to_cover")} /></div>
        </CardContent>
      </Card>
    </div>
  );
}
