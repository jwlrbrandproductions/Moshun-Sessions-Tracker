"use server";

import { createClient } from "@/lib/supabase/server";

export async function logActivity(entry: {
  entityType: string;
  entityId: string;
  actorType: "team_member" | "artist" | "system";
  actorId?: string | null;
  action: string;
  description?: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  await supabase.from("activity_log").insert({
    entity_type: entry.entityType,
    entity_id: entry.entityId,
    actor_type: entry.actorType,
    actor_id: entry.actorId ?? null,
    action: entry.action,
    description: entry.description ?? null,
    metadata: entry.metadata ?? {},
  });
}
