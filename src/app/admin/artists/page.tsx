import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ArtistsFilterBar } from "@/components/admin/artists-filter-bar";
import { ArtistsTable } from "@/components/admin/artists-table";
import type { Artist } from "@/lib/types/database";

export default async function ArtistsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tier?: string; status?: string }>;
}) {
  const { q, tier, status } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("artists")
    .select("*")
    .is("deleted_at", null)
    .order("date_added", { ascending: false });

  if (q) {
    query = query.or(
      `artist_name.ilike.%${q}%,email.ilike.%${q}%,city.ilike.%${q}%`
    );
  }
  if (tier) query = query.eq("artist_tier", tier);
  if (status) query = query.eq("relationship_status", status);

  const { data: artists, error } = await query;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Artists</h1>
          <p className="text-sm text-muted mt-1">The full Moshun Sessions artist database.</p>
        </div>
        <Link href="/admin/artists/new">
          <Button>
            <Plus className="size-4" /> Add artist
          </Button>
        </Link>
      </div>

      <div className="mb-4">
        <ArtistsFilterBar />
      </div>

      {error && <p className="text-sm text-danger">{error.message}</p>}

      {artists && artists.length > 0 ? (
        <ArtistsTable artists={artists as Artist[]} />
      ) : (
        <EmptyState
          icon={Users}
          title="No artists yet"
          description="Add your first artist to start building the Moshun Sessions roster."
          action={
            <Link href="/admin/artists/new">
              <Button size="sm"><Plus className="size-4" /> Add artist</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
