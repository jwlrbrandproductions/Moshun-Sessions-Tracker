"use client";

import { Download, FileJson, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ArtistSubmission, Artist } from "@/lib/types/database";

export function SubmissionExportButtons({
  submission,
  artist,
  sections,
}: {
  submission: ArtistSubmission;
  artist: Artist | null;
  sections: Record<string, unknown>;
}) {
  function downloadJson() {
    const blob = new Blob([JSON.stringify({ submission, artist, sections }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${submission.reference_number}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCsv() {
    const rows: [string, string][] = [];
    for (const [section, data] of Object.entries(sections)) {
      if (data && typeof data === "object") {
        for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
          rows.push([`${section}.${key}`, Array.isArray(value) ? value.join("; ") : String(value ?? "")]);
        }
      }
    }
    const csv = ["Field,Value", ...rows.map(([k, v]) => `"${k}","${String(v).replace(/"/g, '""')}"`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${submission.reference_number}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="outline" onClick={downloadJson}><FileJson className="size-3.5" /> JSON</Button>
      <Button size="sm" variant="outline" onClick={downloadCsv}><Download className="size-3.5" /> CSV</Button>
      <Button size="sm" variant="outline" onClick={() => window.print()}><Printer className="size-3.5" /> Print</Button>
    </div>
  );
}
