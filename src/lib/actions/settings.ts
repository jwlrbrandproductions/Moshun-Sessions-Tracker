"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { z } from "zod";

const settingsSchema = z.object({
  brand_name: z.string().min(1),
  logo_url: z.string().optional().or(z.literal("")),
  primary_color: z.string().optional().or(z.literal("")),
  welcome_message: z.string().min(1),
  welcome_video_url: z.string().optional().or(z.literal("")),
  estimated_completion_minutes: z.coerce.number().int().positive(),
  max_file_size_mb: z.coerce.number().int().positive(),
  ai_provider: z.enum(["none", "anthropic", "openai", "custom"]),
  default_credits: z.string().optional().or(z.literal("")),
});

export async function updateSettingsAction(formData: FormData) {
  const member = await requireTeamMember();
  if (member.role !== "owner" && member.role !== "admin") {
    throw new Error("Only owners and admins can update workspace settings.");
  }
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = settingsSchema.parse(raw);

  const { data: current } = await supabase.from("app_settings").select("*").eq("id", 1).maybeSingle();

  const { error } = await supabase
    .from("app_settings")
    .update({
      brand: {
        ...(current?.brand ?? {}),
        name: parsed.brand_name,
        logoUrl: parsed.logo_url || null,
        primaryColor: parsed.primary_color || "#2563eb",
      },
      portal: {
        ...(current?.portal ?? {}),
        welcomeMessage: parsed.welcome_message,
        welcomeVideoUrl: parsed.welcome_video_url || null,
        estimatedCompletionMinutes: parsed.estimated_completion_minutes,
      },
      uploads: {
        ...(current?.uploads ?? {}),
        maxFileSizeMb: parsed.max_file_size_mb,
      },
      ai_provider: { provider: parsed.ai_provider, model: current?.ai_provider?.model ?? null },
      default_credits: parsed.default_credits || null,
    })
    .eq("id", 1);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/settings");
}

export async function updateTeamMemberRoleAction(memberId: string, role: string) {
  const member = await requireTeamMember();
  if (member.role !== "owner" && member.role !== "admin") {
    throw new Error("Only owners and admins can change roles.");
  }
  const supabase = await createClient();
  const { error } = await supabase.from("team_members").update({ role }).eq("id", memberId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/settings");
}
