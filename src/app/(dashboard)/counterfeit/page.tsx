"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";

export default function CounterfeitPage() {
  const alerts = useDb((s) => s.counterfeit);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => alerts.filter((a) => status === "all" || a.status === status), [alerts, status]);
  return (
    <div>
      <PageHeader title="Counterfeit Detection" description="Review suspicious scans, duplicate serials, invalid identifiers, and investigation outcomes." />
      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">Demo data only. No real counterfeit determination is made by the frontend; backend verification/intelligence services are authoritative in production.</div>
      <DataTable data={filtered} searchPlaceholder="Search serial, reason, location..." searchKeys={["serialId","reason","location","reportedBy","status"]}
        filters={<Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-52"><option value="all">All statuses</option>{["open","under_investigation","confirmed_counterfeit","cleared"].map(s=><option key={s} value={s}>{s.replace(/_/g," ")}</option>)}</Select>}
        columns={[
          { key:"detectedAt", header:"Detected", render:(r:any)=>formatDateTime(r.detectedAt) },
          { key:"serialId", header:"Serial", render:(r:any)=><Link href={`/serialization/${encodeURIComponent(r.serialId)}`} className="text-teal-700 hover:underline font-medium">{r.serialId}</Link> },
          { key:"reason", header:"Reason" },
          { key:"location", header:"Location" },
          { key:"reportedBy", header:"Reported By" },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
          { key:"notes", header:"Notes", render:(r:any)=><span className="text-slate-600">{r.notes || "—"}</span> },
        ]} />
    </div>
  );
}
