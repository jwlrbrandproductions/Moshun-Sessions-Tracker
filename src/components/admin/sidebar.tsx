"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/components/admin/nav-config";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

export function Sidebar({ logoUrl, onNavigate }: { logoUrl?: string | null; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-surface/60 backdrop-blur-sm">
      <div className="flex h-16 items-center px-5 border-b border-border">
        <Link href="/admin/dashboard" onClick={onNavigate}>
          <Logo src={logoUrl} size="sm" />
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {ADMIN_NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/12 text-primary-light shadow-[inset_0_0_0_1px_rgba(59,130,246,0.25)]"
                  : "text-muted hover:bg-surface-hover hover:text-foreground"
              )}
            >
              <Icon className={cn("size-4.5 shrink-0", active ? "text-primary-light" : "text-muted-foreground group-hover:text-foreground")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Moshun Sessions Tracker &amp; Artist Portal
        </p>
      </div>
    </div>
  );
}
