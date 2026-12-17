"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { formatDateTime } from "@/lib/utils";

export default function SerialDetailPage() {
  const { id: raw } = useParams<{ id: string }>();
  const id = decodeURIComponent(raw);
  const serial = useDb((s) => s.serials.find((x) => x.id === id));
  const batch = useDb((s) => s.batches.find((b) => b.id === serial?.batchId));
  const custody = useDb((s) => s.custody.filter((c) => c.entityId === id || (serial && c.entityId === serial.batchId)));
  const recalls = useDb((s) => s.recalls.filter((r) => serial && r.batchIds.includes(serial.batchId)));
  const agg = useDb((s) => s.aggregations.find((a) => a.id === serial?.parentContainerId));
  if (!serial) return <div><PageHeader title="Serial not found" description={`No serialized pack found for ${id}.`} action={<Link href="/serialization"><Button variant="outline">Back</Button></Link>} /></div>;
  return (
    <div className="space-y-6">
      <PageHeader title={serial.id} description="Serialized pack identity and lifecycle view (demo data)." action={<div className="flex gap-2"><Link href="/verification"><Button variant="outline">Verify</Button></Link><Link href="/serialization"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={serial.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Product</p><p className="font-semibold mt-1 text-slate-900">{serial.productName}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Batch</p><Link href={`/batches/${serial.batchId}`} className="font-semibold mt-1 text-teal-700 hover:underline block">{serial.batchNumber}</Link></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Current Facility</p><p className="font-semibold mt-1 text-slate-900">{serial.currentFacilityName || "—"}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Pack Details</CardTitle></CardHeader><CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {([["Serial ID", serial.id], ["Batch", serial.batchNumber], ["Product", serial.productName], ["Current custodian", serial.currentCustodianName || "—"], ["Current facility", serial.currentFacilityName || "—"], ["Parent container", serial.parentContainerId || "None"], ["Last verified", formatDateTime(serial.lastVerifiedAt)], ["Created", formatDateTime(serial.createdAt)], ["Batch expiry", batch ? formatDateTime(batch.expiryDate) : "—"], ["Batch status", batch?.status || "—"]] as [string,string][]).map(([k,v]) => <div key={k}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5 break-all">{v}</p></div>)}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Context</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
          <div><p className="text-slate-500 mb-1">Aggregation</p>{agg ? <Link href={`/aggregation/${agg.id}`} className="text-teal-700 hover:underline font-medium">{agg.id} ({agg.containerType})</Link> : <p className="text-slate-700">Not packed in a container.</p>}</div>
          <div><p className="text-slate-500 mb-1">Recall status</p>{recalls.length ? recalls.map(r => <Link key={r.id} href={`/recalls/${r.id}`} className="flex items-center justify-between p-2 rounded border border-red-100 bg-red-50 mb-2"><span className="text-red-700 font-medium">{r.reference}</span><Badge status={r.status}/></Link>) : <p className="text-emerald-700">No recall linked to this batch.</p>}</div>
          <div><p className="text-slate-500 mb-1">Custodian</p><p className="font-medium text-slate-900">{serial.currentCustodianName || "Unknown"}</p></div>
        </CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Related Custody / Movement Events</CardTitle></CardHeader><CardContent className="space-y-3">{custody.length ? custody.map(c => <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-100"><div><p className="text-sm font-medium text-slate-900">{c.fromOrgName || "Origin"} → {c.toOrgName}</p><p className="text-xs text-slate-500">{formatDateTime(c.transferDate)} • {c.fromFacilityName || "—"} to {c.toFacilityName || "—"} • Ref: {c.shipmentId || c.entityId}</p></div><Badge status={c.status} /></div>) : <p className="text-sm text-slate-500">No custody events directly linked to this serial in demo data.</p>}</CardContent></Card>
    </div>
  );
}
