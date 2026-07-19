import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { invitationStatusTone } from "@/lib/badge-tones";
import { titleCase, formatDate } from "@/lib/utils";
import { InvitationRowActions } from "@/components/admin/invitation-row-actions";
import type { Invitation, Artist } from "@/lib/types/database";

export default async function InvitationsPage() {
  const supabase = await createClient();

  const { data: invitations } = await supabase
    .from("invitations")
    .select("*, artists(artist_name, profile_photo_url)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Invitations</h1>
          <p className="text-sm text-muted mt-1">Generate and track secure artist portal invitations.</p>
        </div>
        <Link href="/admin/invitations/new">
          <Button><Plus className="size-4" /> Invite artist</Button>
        </Link>
      </div>

      {invitations && invitations.length > 0 ? (
        <div className="space-y-3">
          {(invitations as (Invitation & { artists: Pick<Artist, "artist_name" | "profile_photo_url"> | null })[]).map((inv) => (
            <Card key={inv.id} className="p-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground">{inv.artists?.artist_name ?? inv.email ?? "Unlinked invitation"}</p>
                    <Badge tone={invitationStatusTone[inv.status]}>{titleCase(inv.status)}</Badge>
                    <Badge tone="muted">{titleCase(inv.invitation_type)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Sent {formatDate(inv.date_sent)} · Expires {formatDate(inv.expires_at)}
                    {inv.reminder_count > 0 && ` · ${inv.reminder_count} reminder${inv.reminder_count > 1 ? "s" : ""}`}
                  </p>
                </div>
                <InvitationRowActions invitation={inv} />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Send}
          title="No invitations sent yet"
          description="Invite an artist to generate their secure Moshun Sessions portal link."
          action={
            <Link href="/admin/invitations/new">
              <Button size="sm"><Plus className="size-4" /> Invite artist</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
