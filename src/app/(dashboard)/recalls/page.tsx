"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";

export default function RecallsPage() {
  const recalls = useDb((s) => s.recalls);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => recalls.filter((r) => status === "all" || r.status === status), [recalls, status]);
  return (
    <div>
      <PageHeader title="Recall Management" description="Initiate and track recalls, affected scope, and acknowledgments." action={<Link href="/recalls/new"><Button>Initiate recall</Button></Link>} />
      <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">Recall actions are safety-critical. Demo mode uses local mock data; real mode uses confirmed contracts <code className="font-mono">POST /api/recalls</code> and <code className="font-mono">GET /api/recalls/{`{id}`}/affected</code>.</div>
      <DataTable data={filtered} searchPlaceholder="Search recall, product, batch..." searchKeys={["id","reference","productName","reason","status","severity"]}
        filters={<Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-44"><option value="all">All statuses</option>{["draft","active","acknowledged","closed"].map(s=><option key={s} value={s}>{s}</option>)}</Select>}
        columns={[
          { key:"reference", header:"Reference", render:(r:any)=><Link href={`/recalls/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.reference}</Link> },
          { key:"productName", header:"Product" },
          { key:"severity", header:"Severity", render:(r:any)=><Badge status={r.severity} /> },
          { key:"scopeType", header:"Scope", render:(r:any)=> (r.scopeType || "batch").replace(/_/g," ") },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
          { key:"initiatedAt", header:"Initiated", render:(r:any)=>formatDateTime(r.initiatedAt) },
          { key:"acknowledgmentProgressPercent", header:"Ack %", render:(r:any)=>`${r.acknowledgmentProgressPercent}%` },
        ]} />
    </div>
  );
}
