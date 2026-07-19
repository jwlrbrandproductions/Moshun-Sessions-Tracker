import { requireTeamMember } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldHint } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import { TeamRoleSelect } from "@/components/admin/team-role-select";
import { updateSettingsAction } from "@/lib/actions/settings";
import type { AppSettings, TeamMember } from "@/lib/types/database";

export default async function SettingsPage() {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const [{ data: settings }, { data: teamMembers }] = await Promise.all([
    supabase.from("app_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("team_members").select("*").is("deleted_at", null).order("created_at"),
  ]);

  const s = settings as AppSettings | null;
  const canEdit = member.role === "owner" || member.role === "admin";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted mt-1">Brand, portal defaults, and workspace configuration.</p>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Brand &amp; logo</CardTitle>
            <CardDescription>Replace the temporary logo mark shown across the admin dashboard and artist portal.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4"><Logo src={s?.brand.logoUrl} size="lg" /></div>
          <form action={updateSettingsAction} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Brand name</Label>
                <Input name="brand_name" defaultValue={s?.brand.name ?? "Moshun Sessions"} disabled={!canEdit} />
              </div>
              <div>
                <Label>Primary color</Label>
                <Input name="primary_color" type="text" defaultValue={s?.brand.primaryColor ?? "#3b82f6"} disabled={!canEdit} />
              </div>
              <div className="sm:col-span-2">
                <Label>Logo URL</Label>
                <Input name="logo_url" placeholder="https://…/logo.svg" defaultValue={s?.brand.logoUrl ?? ""} disabled={!canEdit} />
                <FieldHint>Upload your logo to Supabase Storage or any CDN, then paste the public URL here.</FieldHint>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium text-foreground mb-3">Artist portal defaults</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label>Welcome message</Label>
                  <Textarea name="welcome_message" rows={3} defaultValue={s?.portal.welcomeMessage} disabled={!canEdit} />
                </div>
                <div>
                  <Label>Welcome video URL</Label>
                  <Input name="welcome_video_url" defaultValue={s?.portal.welcomeVideoUrl ?? ""} disabled={!canEdit} />
                </div>
                <div>
                  <Label>Estimated completion time (minutes)</Label>
                  <Input type="number" name="estimated_completion_minutes" defaultValue={s?.portal.estimatedCompletionMinutes ?? 25} disabled={!canEdit} />
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium text-foreground mb-3">Uploads</p>
              <div>
                <Label>Max file size (MB)</Label>
                <Input type="number" name="max_file_size_mb" defaultValue={s?.uploads.maxFileSizeMb ?? 300} disabled={!canEdit} className="w-40" />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium text-foreground mb-3">AI content generation</p>
              <div>
                <Label>Provider preference</Label>
                <Select name="ai_provider" defaultValue={s?.ai_provider.provider ?? "none"} disabled={!canEdit} className="w-56">
                  <option value="none">None (template-based only)</option>
                  <option value="anthropic">Anthropic Claude</option>
                  <option value="openai">OpenAI</option>
                  <option value="custom">Custom</option>
                </Select>
                <FieldHint>
                  Actual API keys are set via server environment variables (ANTHROPIC_API_KEY / OPENAI_API_KEY), never stored here.
                  Without a key configured, generation always falls back to the built-in template engine.
                </FieldHint>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <Label>Default credits line</Label>
              <Input name="default_credits" placeholder="Directed by ... · Produced by Moshun Sessions" defaultValue={s?.default_credits ?? ""} disabled={!canEdit} />
            </div>

            {canEdit && (
              <div className="flex justify-end">
                <Button type="submit">Save settings</Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Team members</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {(teamMembers as TeamMember[] | null)?.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5">
              <div className="flex items-center gap-3">
                <Avatar name={m.full_name} src={m.avatar_url} size="sm" />
                <div>
                  <p className="text-sm text-foreground">{m.full_name}</p>
                  <p className="text-xs text-muted-foreground">{m.email}</p>
                </div>
              </div>
              <TeamRoleSelect memberId={m.id} role={m.role} disabled={!canEdit} />
            </div>
          ))}
          <FieldHint>
            New accounts are created in Supabase Auth, then added here by inserting a matching team_members row (see README).
          </FieldHint>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Data export &amp; deletion</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted space-y-2">
          <p>Export any artist, submission, or session as JSON/CSV from its detail page.</p>
          <p>To permanently delete workspace data, use the Supabase dashboard SQL editor — records use soft-delete (deleted_at) by default so accidental removals are recoverable first.</p>
        </CardContent>
      </Card>
    </div>
  );
}
