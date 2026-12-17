"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";

export default function ExcursionsPage() {
  const excursions = useDb((s) => s.excursions);
  const [severity, setSeverity] = useState("all");
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => excursions.filter((e) => (severity === "all" || e.severity === severity) && (status === "all" || e.status === status)), [excursions, severity, status]);
  return (
    <div>
      <PageHeader title="Excursion Management" description="Investigate temperature/humidity excursions and track resolution actions." />
      <DataTable data={filtered} searchPlaceholder="Search excursion, shipment, batch, product..." searchKeys={["id","shipmentId","batchNumber","productName","severity","status","recommendedAction"]}
        filters={<div className="flex gap-2 flex-col sm:flex-row"><Select value={severity} onChange={e=>setSeverity(e.target.value)} className="sm:w-36"><option value="all">All severities</option><option value="warning">Warning</option><option value="critical">Critical</option></Select><Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-40"><option value="all">All statuses</option>{["open","investigating","resolved","closed"].map(s=><option key={s} value={s}>{s}</option>)}</Select></div>}
        columns={[
          { key:"id", header:"Excursion", render:(r:any)=><Link href={`/excursions/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.id}</Link> },
          { key:"detectedAt", header:"Detected", render:(r:any)=>formatDateTime(r.detectedAt) },
          { key:"shipmentId", header:"Shipment", render:(r:any)=> r.shipmentId ? <Link href={`/shipments/${r.shipmentId}`} className="hover:underline">{r.shipmentId}</Link> : "—" },
          { key:"productName", header:"Product / Batch", render:(r:any)=><div><div>{r.productName}</div><div className="text-xs text-slate-500">{r.batchNumber}</div></div> },
          { key:"maxTempC", header:"Peak Temp", render:(r:any)=><span className="text-red-700 font-medium">{r.maxTempC}°C</span> },
          { key:"durationMinutes", header:"Duration", render:(r:any)=>`${r.durationMinutes} min` },
          { key:"severity", header:"Severity", render:(r:any)=><Badge status={r.severity} /> },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
        ]} />
    </div>
  );
}
