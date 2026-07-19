import { Handshake } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { createPartnerAction } from "@/lib/actions/partners";
import { PARTNER_TYPES, PARTNER_STAGES } from "@/lib/validations/partner";
import { titleCase, formatDate } from "@/lib/utils";
import type { Partner } from "@/lib/types/database";

const STAGE_TONE: Record<string, "muted" | "info" | "warning" | "success" | "danger"> = {
  prospect: "muted", contacted: "info", negotiating: "warning", active: "success", completed: "success", declined: "danger",
};

export default async function PartnersPage() {
  const supabase = await createClient();
  const { data: partners } = await supabase.from("partners").select("*").is("deleted_at", null).order("created_at", { ascending: false });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Partners</h1>
        <p className="text-sm text-muted mt-1">Venues, sponsors, vendors, and other collaborators.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Add a partner</CardTitle></CardHeader>
        <CardContent>
          <form action={createPartnerAction} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div><Label>Company</Label><Input name="company" required /></div>
            <div>
              <Label>Type</Label>
              <Select name="partner_type" defaultValue="venue">
                {PARTNER_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
              </Select>
            </div>
            <div>
              <Label>Relationship stage</Label>
              <Select name="relationship_stage" defaultValue="prospect">
                {PARTNER_STAGES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
              </Select>
            </div>
            <div><Label>Estimated value</Label><Input type="number" step="0.01" name="estimated_value" /></div>
            <div><Label>Follow-up date</Label><Input type="date" name="follow_up_date" /></div>
            <div><Label>Proposal</Label><Input name="proposal" /></div>
            <div className="sm:col-span-3"><Label>Notes</Label><Input name="notes" /></div>
            <Button type="submit">Add partner</Button>
          </form>
        </CardContent>
      </Card>

      {partners && partners.length > 0 ? (
        <div className="space-y-2">
          {(partners as Partner[]).map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{p.company}</p>
                    <Badge tone="muted">{titleCase(p.partner_type)}</Badge>
                  </div>
                  {p.follow_up_date && <p className="text-xs text-muted-foreground mt-1">Follow up {formatDate(p.follow_up_date)}</p>}
                </div>
                <Badge tone={STAGE_TONE[p.relationship_stage]}>{titleCase(p.relationship_stage)}</Badge>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Handshake} title="No partners yet" />
      )}
    </div>
  );
}
