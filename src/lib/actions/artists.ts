"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireTeamMember } from "@/lib/auth";
import { artistSchema } from "@/lib/validations/artist";
import { logActivity } from "@/lib/actions/activity";

export async function createArtistAction(formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const raw = Object.fromEntries(formData.entries());
  const parsed = artistSchema.parse(raw);

  const tags = parsed.tags
    ? parsed.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  const { data, error } = await supabase
    .from("artists")
    .insert({
      ...parsed,
      tags,
      created_by: member.id,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "artist",
    entityId: data.id,
    actorType: "team_member",
    actorId: member.id,
    action: "created",
    description: `${member.full_name} added ${parsed.artist_name} to the artist database.`,
  });

  revalidatePath("/admin/artists");
  redirect(`/admin/artists/${data.id}`);
}

export async function updateArtistAction(artistId: string, formData: FormData) {
  const member = await requireTeamMember();
  const supabase = await createClient();

  const raw = Object.fromEntries(formData.entries());
  const parsed = artistSchema.parse(raw);
  const tags = parsed.tags
    ? parsed.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  const { error } = await supabase
    .from("artists")
    .update({ ...parsed, tags })
    .eq("id", artistId);

  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "artist",
    entityId: artistId,
    actorType: "team_member",
    actorId: member.id,
    action: "updated",
    description: `${member.full_name} updated artist details.`,
  });

  revalidatePath("/admin/artists");
  revalidatePath(`/admin/artists/${artistId}`);
  redirect(`/admin/artists/${artistId}`);
}

export async function softDeleteArtistAction(artistId: string) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase
    .from("artists")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", artistId);
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "artist",
    entityId: artistId,
    actorType: "team_member",
    actorId: member.id,
    action: "archived",
    description: `${member.full_name} archived this artist.`,
  });

  revalidatePath("/admin/artists");
}

export async function bulkUpdateRelationshipStatusAction(artistIds: string[], status: string) {
  await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase
    .from("artists")
    .update({ relationship_status: status })
    .in("id", artistIds);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/artists");
}

export async function addArtistNoteAction(artistId: string, body: string, isPrivate: boolean) {
  const member = await requireTeamMember();
  const supabase = await createClient();
  const { error } = await supabase.from("notes").insert({
    entity_type: "artist",
    entity_id: artistId,
    author_id: member.id,
    body,
    is_private: isPrivate,
  });
  if (error) throw new Error(error.message);

  await logActivity({
    entityType: "artist",
    entityId: artistId,
    actorType: "team_member",
    actorId: member.id,
    action: "note_added",
    description: `${member.full_name} added a note.`,
  });

  revalidatePath(`/admin/artists/${artistId}`);
}
