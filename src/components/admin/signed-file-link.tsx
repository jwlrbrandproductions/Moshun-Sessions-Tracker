"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";
import { getSignedFileUrlAction } from "@/lib/actions/submissions";

export function SignedFileLink({ fileId }: { fileId: string }) {
  const [loading, setLoading] = React.useState(false);

  async function open() {
    setLoading(true);
    try {
      const url = await getSignedFileUrlAction(fileId);
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={open} className="text-muted hover:text-primary-light shrink-0" title="Download">
      {loading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
    </button>
  );
}
