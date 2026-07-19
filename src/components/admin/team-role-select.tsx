"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";
import { updateTeamMemberRoleAction } from "@/lib/actions/settings";
import { useToast } from "@/components/ui/toast";
import { titleCase } from "@/lib/utils";

const ROLES = ["owner", "admin", "producer", "editor", "social_media_manager", "viewer"] as const;

export function TeamRoleSelect({ memberId, role, disabled }: { memberId: string; role: string; disabled?: boolean }) {
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  return (
    <Select
      defaultValue={role}
      disabled={disabled || pending}
      className="w-44 h-8 text-xs"
      onChange={(e) => {
        startTransition(async () => {
          try {
            await updateTeamMemberRoleAction(memberId, e.target.value);
            push({ tone: "success", title: "Role updated" });
          } catch (err) {
            push({ tone: "error", title: "Could not update role", description: err instanceof Error ? err.message : undefined });
          }
        });
      }}
    >
      {ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
    </Select>
  );
}
