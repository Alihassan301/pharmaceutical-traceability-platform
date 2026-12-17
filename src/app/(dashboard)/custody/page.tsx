"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";

export default function CustodyPage() {
  const custody = useDb((s) => s.custody);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => custody.filter((c) => status === "all" || c.status === status), [custody, status]);
  return (
    <div>
      <PageHeader title="Custody Tracking" description="Track chain-of-custody transfer events across shipments, containers, and batches." />
      <DataTable data={filtered} searchPlaceholder="Search shipment, entity, org, facility..." searchKeys={["id","shipmentId","entityId","fromOrgName","toOrgName","fromFacilityName","toFacilityName","authorizedBy","status"]}
        filters={<Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-44"><option value="all">All statuses</option>{["pending","confirmed","disputed","cancelled"].map(s=><option key={s} value={s}>{s}</option>)}</Select>}
        columns={[
          { key:"transferDate", header:"Transfer Date", render:(r:any)=>formatDateTime(r.transferDate) },
          { key:"entityId", header:"Entity", render:(r:any)=> r.shipmentId ? <Link href={`/shipments/${r.shipmentId}`} className="text-teal-700 hover:underline font-medium">{r.shipmentId}</Link> : <span className="font-medium">{r.entityId}</span> },
          { key:"fromOrgName", header:"From", render:(r:any)=><div><div className="text-slate-900">{r.fromOrgName || "—"}</div><div className="text-xs text-slate-500">{r.fromFacilityName || ""}</div></div> },
          { key:"toOrgName", header:"To", render:(r:any)=><div><div className="text-slate-900">{r.toOrgName}</div><div className="text-xs text-slate-500">{r.toFacilityName || ""}</div></div> },
          { key:"authorizedBy", header:"Authorized By", render:(r:any)=><div><div>{r.authorizedBy}</div><div className="text-xs text-slate-500">{(r.authorizedByRole||"").replace(/_/g," ")}</div></div> },
          { key:"signatureStatus", header:"Signature", render:(r:any)=><Badge status={r.signatureStatus} /> },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
        ]} />
    </div>
  );
}
