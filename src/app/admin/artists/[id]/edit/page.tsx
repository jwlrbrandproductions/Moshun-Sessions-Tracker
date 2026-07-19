import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ArtistForm } from "@/components/admin/artist-form";
import { updateArtistAction } from "@/lib/actions/artists";
import type { Artist } from "@/lib/types/database";

export default async function EditArtistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: artist } = await supabase.from("artists").select("*").eq("id", id).maybeSingle();

  if (!artist) notFound();

  const boundAction = updateArtistAction.bind(null, id);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Edit {artist.artist_name}</h1>
      </div>
      <ArtistForm action={boundAction} defaultValues={artist as Artist} submitLabel="Save changes" />
    </div>
  );
}
