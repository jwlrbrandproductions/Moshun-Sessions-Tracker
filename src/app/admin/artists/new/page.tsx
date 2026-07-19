import { ArtistForm } from "@/components/admin/artist-form";
import { createArtistAction } from "@/lib/actions/artists";

export default function NewArtistPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Add artist</h1>
        <p className="text-sm text-muted mt-1">Create a new record in the Moshun Sessions artist database.</p>
      </div>
      <ArtistForm action={createArtistAction} submitLabel="Create artist" />
    </div>
  );
}
