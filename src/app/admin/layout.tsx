import { requireTeamMember } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/admin-shell";
import type { AppSettings } from "@/lib/types/database";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const [{ data: settings }, { count: unread }] = await Promise.all([
    supabase.from("app_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", member.id)
      .is("read_at", null),
  ]);

  const brand = (settings as AppSettings | null)?.brand;

  return (
    <AdminShell member={member} logoUrl={brand?.logoUrl} unreadNotifications={unread ?? 0}>
      {children}
    </AdminShell>
  );
}
