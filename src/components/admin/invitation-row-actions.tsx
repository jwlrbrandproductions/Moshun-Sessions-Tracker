"use client";

import * as React from "react";
import { Copy, Send, RotateCw, Ban, CalendarPlus, Eye, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { getPortalUrl } from "@/lib/invite-link";
import {
  markInvitationSentAction,
  resendInvitationAction,
  revokeInvitationAction,
  extendInvitationAction,
} from "@/lib/actions/invitations";
import { useToast } from "@/components/ui/toast";
import type { Invitation } from "@/lib/types/database";

export function InvitationRowActions({ invitation }: { invitation: Invitation }) {
  const [copied, setCopied] = React.useState(false);
  const [channel, setChannel] = React.useState<"email" | "instagram_dm" | "text">("email");
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  const portalUrl = getPortalUrl(invitation.token);

  function copyLink() {
    navigator.clipboard.writeText(portalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function markSent() {
    startTransition(async () => {
      await markInvitationSentAction(invitation.id, channel);
      push({ tone: "success", title: "Marked as sent" });
    });
  }

  function resend() {
    startTransition(async () => {
      await resendInvitationAction(invitation.id);
      push({ tone: "success", title: "Reminder logged" });
    });
  }

  function revoke() {
    if (!confirm("Revoke this invitation link? The artist will no longer be able to access their portal.")) return;
    startTransition(async () => {
      await revokeInvitationAction(invitation.id);
      push({ tone: "info", title: "Invitation revoked" });
    });
  }

  function extend() {
    startTransition(async () => {
      await extendInvitationAction(invitation.id, 30);
      push({ tone: "success", title: "Expiration extended 30 days" });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button size="sm" variant="secondary" onClick={copyLink} title={portalUrl}>
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? "Copied" : "Copy link"}
      </Button>

      {invitation.status === "draft" && (
        <div className="flex items-center gap-1">
          <Select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="h-8 text-xs w-32">
            <option value="email">Email</option>
            <option value="instagram_dm">Instagram DM</option>
            <option value="text">Text</option>
          </Select>
          <Button size="sm" onClick={markSent} isLoading={pending}>
            <Send className="size-3.5" /> Mark sent
          </Button>
        </div>
      )}

      {["sent", "opened", "form_started"].includes(invitation.status) && (
        <Button size="sm" variant="outline" onClick={resend} isLoading={pending}>
          <RotateCw className="size-3.5" /> Remind
        </Button>
      )}

      {invitation.status !== "revoked" && invitation.status !== "submitted" && (
        <>
          <Button size="sm" variant="outline" onClick={extend} isLoading={pending}>
            <CalendarPlus className="size-3.5" /> Extend
          </Button>
          <Button size="sm" variant="danger" onClick={revoke} isLoading={pending}>
            <Ban className="size-3.5" /> Revoke
          </Button>
        </>
      )}

      <a href={portalUrl} target="_blank" rel="noreferrer">
        <Button size="sm" variant="ghost"><Eye className="size-3.5" /> Preview</Button>
      </a>
    </div>
  );
}
