"use client";

import * as React from "react";
import Link from "next/link";
import { Download, ChevronRight } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { relationshipStatusTone, artistTierTone } from "@/lib/badge-tones";
import { titleCase, formatDate } from "@/lib/utils";
import { bulkUpdateRelationshipStatusAction } from "@/lib/actions/artists";
import { RELATIONSHIP_STATUSES } from "@/lib/validations/artist";
import type { Artist } from "@/lib/types/database";
import { useToast } from "@/components/ui/toast";

export function ArtistsTable({ artists }: { artists: Artist[] }) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { push } = useToast();

  function toggleAll() {
    setSelected((prev) => (prev.size === artists.length ? new Set() : new Set(artists.map((a) => a.id))));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function exportCsv() {
    const rows = artists.filter((a) => selected.size === 0 || selected.has(a.id));
    const headers = [
      "Artist Name", "Legal Name", "Email", "Phone", "City", "State", "Country",
      "Genre", "Tier", "Relationship Status", "Audience Size", "Date Added",
    ];
    const csv = [
      headers.join(","),
      ...rows.map((a) =>
        [
          a.artist_name, a.legal_name ?? "", a.email ?? "", a.phone ?? "", a.city ?? "",
          a.state ?? "", a.country ?? "", a.genre ?? "", a.artist_tier, a.relationship_status,
          a.audience_size ?? "", a.date_added,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moshun-artists-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function applyBulkStatus() {
    if (!bulkStatus || selected.size === 0) return;
    startTransition(async () => {
      await bulkUpdateRelationshipStatusAction(Array.from(selected), bulkStatus);
      push({ tone: "success", title: `Updated ${selected.size} artist${selected.size === 1 ? "" : "s"}` });
      setSelected(new Set());
      setBulkStatus("");
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {selected.size > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-3 py-2">
            <span className="text-xs text-muted">{selected.size} selected</span>
            <Select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)} className="h-8 text-xs w-44">
              <option value="">Set status…</option>
              {RELATIONSHIP_STATUSES.map((s) => (
                <option key={s} value={s}>{titleCase(s)}</option>
              ))}
            </Select>
            <Button size="sm" variant="secondary" onClick={applyBulkStatus} isLoading={pending} disabled={!bulkStatus}>
              Apply
            </Button>
          </div>
        )}
        <Button size="sm" variant="outline" className="ml-auto" onClick={exportCsv}>
          <Download className="size-3.5" /> Export CSV
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-elevated/60 text-left text-xs text-muted uppercase tracking-wide">
              <th className="p-3 w-10">
                <Checkbox checked={selected.size === artists.length && artists.length > 0} onChange={toggleAll} />
              </th>
              <th className="p-3">Artist</th>
              <th className="p-3">Genre</th>
              <th className="p-3">Location</th>
              <th className="p-3">Tier</th>
              <th className="p-3">Status</th>
              <th className="p-3">Audience</th>
              <th className="p-3">Added</th>
              <th className="p-3 w-8" />
            </tr>
          </thead>
          <tbody>
            {artists.map((artist) => (
              <tr key={artist.id} className="border-b border-border last:border-0 hover:bg-surface-hover/60 transition-colors">
                <td className="p-3" onClick={(e) => e.stopPropagation()}>
                  <Checkbox checked={selected.has(artist.id)} onChange={() => toggleOne(artist.id)} />
                </td>
                <td className="p-3">
                  <Link href={`/admin/artists/${artist.id}`} className="flex items-center gap-3 group">
                    <Avatar name={artist.artist_name} src={artist.profile_photo_url} size="sm" />
                    <div>
                      <p className="font-medium text-foreground group-hover:text-primary-light transition-colors">{artist.artist_name}</p>
                      <p className="text-xs text-muted-foreground">{artist.email || "No email on file"}</p>
                    </div>
                  </Link>
                </td>
                <td className="p-3 text-muted">{artist.genre || "—"}</td>
                <td className="p-3 text-muted">{[artist.city, artist.state].filter(Boolean).join(", ") || "—"}</td>
                <td className="p-3">
                  <Badge tone={artistTierTone[artist.artist_tier]}>{titleCase(artist.artist_tier)}</Badge>
                </td>
                <td className="p-3">
                  <Badge tone={relationshipStatusTone[artist.relationship_status]}>{titleCase(artist.relationship_status)}</Badge>
                </td>
                <td className="p-3 text-muted">{artist.audience_size?.toLocaleString() ?? "—"}</td>
                <td className="p-3 text-muted-foreground text-xs">{formatDate(artist.date_added)}</td>
                <td className="p-3">
                  <Link href={`/admin/artists/${artist.id}`}>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
