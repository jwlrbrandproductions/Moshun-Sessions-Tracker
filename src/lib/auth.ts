import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { TeamMember } from "@/lib/types/database";

export async function getCurrentTeamMember(): Promise<TeamMember | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("team_members").select("*").eq("id", user.id).maybeSingle();
  return data as TeamMember | null;
}

export async function requireTeamMember(): Promise<TeamMember> {
  const member = await getCurrentTeamMember();
  if (!member) {
    redirect("/login");
  }
  return member;
}
