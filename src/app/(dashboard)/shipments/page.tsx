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

export default function ShipmentsPage() {
  const shipments = useDb((s) => s.shipments);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => shipments.filter((s) => status === "all" || s.status === status), [shipments, status]);
  return (
    <div>
      <PageHeader title="Shipments" description="Track outbound and inbound shipments, custody handoffs, and delivery status." action={<Link href="/shipments/new"><Button>Create shipment</Button></Link>} />
      <DataTable data={filtered} searchPlaceholder="Search shipment, origin, destination, batch..." searchKeys={["id","originName","destinationName","status","custodianName"]}
        filters={<Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-44"><option value="all">All statuses</option>{["created","dispatched","in_transit","arrived","received","delayed","cancelled"].map(s=><option key={s} value={s}>{s.replace(/_/g," ")}</option>)}</Select>}
        columns={[
          { key:"id", header:"Shipment ID", render:(r:any)=><Link href={`/shipments/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.id}</Link> },
          { key:"originName", header:"Origin" },
          { key:"destinationName", header:"Destination" },
          { key:"custodianName", header:"Custodian" },
          { key:"dispatchDate", header:"Dispatched", render:(r:any)=>formatDateTime(r.dispatchDate) },
          { key:"expectedArrival", header:"ETA", render:(r:any)=>formatDateTime(r.expectedArrival) },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
        ]} />
    </div>
  );
}
