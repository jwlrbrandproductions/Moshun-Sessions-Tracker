"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, Bell, LogOut, Search } from "lucide-react";
import { Sidebar } from "@/components/admin/sidebar";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { TeamMember } from "@/lib/types/database";

export function AdminShell({
  member,
  logoUrl,
  unreadNotifications,
  children,
}: {
  member: TeamMember | null;
  logoUrl?: string | null;
  unreadNotifications: number;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30">
        <Sidebar logoUrl={logoUrl} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-in-up">
            <div className="relative h-full">
              <Sidebar logoUrl={logoUrl} onNavigate={() => setMobileOpen(false)} />
              <button
                className="absolute top-4 right-[-44px] flex size-9 items-center justify-center rounded-full bg-surface-elevated border border-border text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 backdrop-blur-md px-4 lg:px-6">
          <button className="lg:hidden text-muted hover:text-foreground" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <Logo size="sm" src={logoUrl} showWordmark={false} />
          </div>

          <div className="hidden md:flex flex-1 max-w-md items-center gap-2 rounded-xl border border-border bg-surface px-3 h-9 text-sm text-muted">
            <Search className="size-4" />
            <span>Search artists, sessions, submissions…</span>
            <kbd className="ml-auto text-[10px] rounded border border-border px-1.5 py-0.5 text-muted-foreground">⌘K</kbd>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/admin/settings"
              className="relative flex size-9 items-center justify-center rounded-xl text-muted hover:bg-surface-hover hover:text-foreground"
            >
              <Bell className="size-4.5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-white">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <Avatar name={member?.full_name} src={member?.avatar_url} size="sm" />
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-medium text-foreground">{member?.full_name ?? "Team member"}</p>
                <p className="text-[11px] text-muted-foreground capitalize">{member?.role?.replace(/_/g, " ") ?? ""}</p>
              </div>
              <button onClick={handleSignOut} className="ml-1 text-muted hover:text-danger" title="Sign out">
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
