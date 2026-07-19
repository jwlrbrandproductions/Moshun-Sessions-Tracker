import { titleCase } from "@/lib/utils";

export function SectionDataList({ data }: { data: Record<string, unknown> }) {
  const entries = Object.entries(data).filter(([, v]) => {
    if (v === null || v === undefined || v === "") return false;
    if (Array.isArray(v) && v.length === 0) return false;
    return true;
  });

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">Not provided yet.</p>;
  }

  return (
    <dl className="space-y-2">
      {entries.map(([key, value]) => (
        <div key={key} className="grid grid-cols-3 gap-3 text-sm">
          <dt className="text-muted-foreground col-span-1">{titleCase(key)}</dt>
          <dd className="text-foreground col-span-2 whitespace-pre-wrap">
            {Array.isArray(value) ? value.join(", ") : typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
