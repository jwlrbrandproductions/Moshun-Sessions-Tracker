import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldHint } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createContentTemplateAction, addInterviewQuestionAction } from "@/lib/actions/templates";
import { ContentTemplateDeleteButton } from "@/components/admin/content-template-delete-button";
import { InterviewQuestionToggle } from "@/components/admin/interview-question-toggle";
import { AgreementEditor } from "@/components/admin/agreement-editor";
import type { ContentTemplate, InterviewQuestion, Agreement } from "@/lib/types/database";

export default async function TemplatesPage() {
  const supabase = await createClient();
  const [{ data: templates }, { data: questions }, { data: agreement }] = await Promise.all([
    supabase.from("content_templates").select("*").order("created_at", { ascending: false }),
    supabase.from("interview_questions").select("*").order("sort_order"),
    supabase.from("agreements").select("*").eq("is_active", true).order("version", { ascending: false }).limit(1).maybeSingle(),
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Templates</h1>
        <p className="text-sm text-muted mt-1">
          Manage the terms artists sign, the Moshun Conversation questions, and reusable content copy templates.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Terms &amp; expectations</CardTitle>
            <CardDescription>Shown to every artist during Step 2 of the portal.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {agreement ? (
            <AgreementEditor agreementId={(agreement as Agreement).id} sections={(agreement as Agreement).sections} />
          ) : (
            <p className="text-sm text-muted-foreground">No active agreement found. Run the seed migration to create one.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Moshun Conversation questions</CardTitle>
            <CardDescription>Editable interview prep prompts shown at Step 6 of the portal.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={addInterviewQuestionAction} className="flex gap-2">
            <Input name="question_text" placeholder="Add a new question…" required className="flex-1" />
            <input type="hidden" name="template_name" value="default" />
            <Button type="submit" size="sm">Add</Button>
          </form>
          <div className="space-y-2">
            {(questions as InterviewQuestion[] | null)?.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5">
                <p className="text-sm text-foreground">{q.question_text}</p>
                <InterviewQuestionToggle id={q.id} isActive={q.is_active} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Content templates</CardTitle>
            <CardDescription>
              Reusable copy blocks. Use variables like {"{{artist_name}}"}, {"{{song_title}}"}, {"{{venue_name}}"}.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={createContentTemplateAction} className="space-y-3 border-b border-border pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label>Category</Label>
                <Select name="category" defaultValue="outreach">
                  <option value="outreach">Outreach message</option>
                  <option value="reminder">Reminder message</option>
                  <option value="submission_confirmation">Submission confirmation</option>
                  <option value="correction_request">Correction request</option>
                  <option value="approval_message">Approval message</option>
                  <option value="shoot_reminder">Shoot reminder</option>
                  <option value="thank_you">Thank-you message</option>
                  <option value="release_announcement">Release announcement</option>
                  <option value="instagram_caption">Instagram caption</option>
                  <option value="youtube_description">YouTube description</option>
                  <option value="youtube_title">YouTube title format</option>
                  <option value="hashtag_group">Hashtag group</option>
                </Select>
              </div>
              <div><Label>Name</Label><Input name="name" required /></div>
              <div>
                <Label>Platform (optional)</Label>
                <Select name="platform" defaultValue="">
                  <option value="">—</option>
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="artist_delivery">Artist delivery</option>
                </Select>
              </div>
            </div>
            <div>
              <Label>Body</Label>
              <Textarea name="body" rows={4} required placeholder="Hi {{artist_name}}, ..." />
              <FieldHint>Variables in {"{{double_curly}}"} braces are auto-detected and saved.</FieldHint>
            </div>
            <Button type="submit" size="sm">Save template</Button>
          </form>

          <div className="space-y-2">
            {(templates as ContentTemplate[] | null)?.map((t) => (
              <div key={t.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{t.name}</p>
                    <Badge tone="muted">{t.category.replace(/_/g, " ")}</Badge>
                  </div>
                  <ContentTemplateDeleteButton id={t.id} />
                </div>
                <p className="text-xs text-muted mt-1.5 whitespace-pre-wrap line-clamp-3">{t.body}</p>
              </div>
            ))}
            {(!templates || templates.length === 0) && <p className="text-sm text-muted-foreground">No templates yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
