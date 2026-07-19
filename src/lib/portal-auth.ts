import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Invitation } from "@/lib/types/database";

export class PortalAccessError extends Error {}

/**
 * The only "authentication" an artist has is possession of their invitation
 * token. Every portal-facing server action / route handler must call this
 * first before reading or writing anything.
 */
export async function loadInvitationByToken(token: string): Promise<Invitation> {
  const supabase = createAdminClient();
  const { data: invitation } = await supabase
    .from("invitations")
    .select("*")
    .eq("token", token)
    .is("deleted_at", null)
    .maybeSingle();

  if (!invitation) throw new PortalAccessError("This invitation link is not valid.");
  if (invitation.status === "revoked") throw new PortalAccessError("This invitation link has been revoked.");
  if (invitation.expires_at && new Date(invitation.expires_at) < new Date()) {
    throw new PortalAccessError("This invitation link has expired. Please request a new one.");
  }
  return invitation as Invitation;
}
