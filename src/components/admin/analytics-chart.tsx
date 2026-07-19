"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function AnalyticsChart({ data }: { data: { date: string; views: number; shares: number }[] }) {
  if (data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">No analytics recorded yet.</div>;
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,205,0.12)" />
          <XAxis dataKey="date" stroke="#6b7593" fontSize={11} tickLine={false} />
          <YAxis stroke="#6b7593" fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "#12172b", border: "1px solid rgba(148,163,205,0.2)", borderRadius: 12, fontSize: 12 }}
            labelStyle={{ color: "#f3f5fa" }}
          />
          <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="shares" stroke="#60a5fa" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
