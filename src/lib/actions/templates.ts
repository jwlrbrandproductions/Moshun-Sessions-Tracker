"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { z } from "zod";

const contentTemplateSchema = z.object({
  category: z.string().min(1),
  name: z.string().min(1),
  platform: z.enum(["instagram", "youtube", "artist_delivery"]).optional(),
  tone: z.string().optional().or(z.literal("")),
  length: z.string().optional().or(z.literal("")),
  body: z.string().min(1),
});

export async function createContentTemplateAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = contentTemplateSchema.parse(raw);

  const { error } = await supabase.from("content_templates").insert({
    ...parsed,
    platform: parsed.platform || null,
    variables: Array.from(parsed.body.matchAll(/{{\s*([a-zA-Z0-9_]+)\s*}}/g)).map((m) => m[1]),
    created_by: member.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/templates");
}

export async function deleteContentTemplateAction(id: string) {
  await requireTeamMember();
  const supabase = await createClient();
  await supabase.from("content_templates").delete().eq("id", id);
  revalidatePath("/admin/templates");
}

const questionSchema = z.object({
  question_text: z.string().min(1),
  template_name: z.string().min(1).default("default"),
});

export async function addInterviewQuestionAction(formData: FormData) {
  await requireTeamMember();
  const supabase = await createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = questionSchema.parse(raw);

  const { count } = await supabase
    .from("interview_questions")
    .select("id", { count: "exact", head: true })
    .eq("template_name", parsed.template_name);

  const { error } = await supabase.from("interview_questions").insert({
    ...parsed,
    sort_order: (count ?? 0) + 1,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/templates");
}

export async function toggleInterviewQuestionAction(id: string, isActive: boolean) {
  await requireTeamMember();
  const supabase = await createClient();
  await supabase.from("interview_questions").update({ is_active: isActive }).eq("id", id);
  revalidatePath("/admin/templates");
}

export async function updateAgreementSectionsAction(agreementId: string, sectionsJson: string) {
  await requireTeamMember();
  const supabase = await createClient();
  let sections;
  try {
    sections = JSON.parse(sectionsJson);
  } catch {
    throw new Error("Terms sections must be valid JSON.");
  }
  const { error } = await supabase.from("agreements").update({ sections }).eq("id", agreementId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/templates");
}
