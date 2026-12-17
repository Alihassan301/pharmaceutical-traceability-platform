"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Input } from "@/components/common/input";
import { formatDate, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const batch = useDb((s) => s.batches.find((b) => b.id === id));
  const serials = useDb((s) => s.serials.filter((x) => x.batchId === id));
  const shipments = useDb((s) => s.shipments.filter((x) => x.batchIds.includes(id)));
  const custody = useDb((s) => s.custody.filter((x) => x.entityId === id || (x.shipmentId && shipments.some((sh) => sh.id === x.shipmentId))));
  const recalls = useDb((s) => s.recalls.filter((r) => r.batchIds.includes(id)));
  const generateSerials = useDb((s) => s.generateSerials);
  const [count, setCount] = useState("10");
  if (!batch) return <div><PageHeader title="Batch not found" description="The requested batch does not exist." action={<Link href="/batches"><Button variant="outline">Back to batches</Button></Link>} /></div>;
  const expirySoon = new Date(batch.expiryDate).getTime() - Date.now() < 90 * 24 * 3600 * 1000;
  return (
    <div className="space-y-6">
      <PageHeader title={batch.batchNumber} description={`Batch details for ${batch.productName}`} action={<div className="flex gap-2"><Link href="/serialization"><Button variant="outline">Serialization</Button></Link><Link href="/batches"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={batch.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Quantity</p><p className="text-2xl font-bold mt-1">{batch.quantity.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Serialized Packs</p><p className="text-2xl font-bold mt-1">{serials.length.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Expiry</p><p className={`text-lg font-semibold mt-1 ${new Date(batch.expiryDate) < new Date() ? "text-red-700" : expirySoon ? "text-amber-700" : "text-slate-900"}`}>{formatDate(batch.expiryDate)}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Batch Overview</CardTitle></CardHeader><CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">{[["Batch ID", batch.id], ["Batch Number", batch.batchNumber], ["Product", batch.productName], ["Manufacturer", batch.manufacturer], ["Manufacturing Date", formatDate(batch.manufacturingDate)], ["Expiry Date", formatDate(batch.expiryDate)], ["Serial Range", `${batch.serialRangeStart || "—"} to ${batch.serialRangeEnd || "—"}`], ["Created By", batch.createdBy], ["Created At", formatDateTime(batch.createdAt)]].map(([k, v]) => (<div key={String(k)}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{v as any}</p></div>))}</CardContent></Card>
        <Card><CardHeader><CardTitle>Generate Serial Numbers</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm text-slate-600">Create serialized pack IDs for this batch (demo local generation; production uses backend serialization workflow).</p><Input type="number" min="1" max="500" value={count} onChange={(e) => setCount(e.target.value)} /><Button className="w-full" onClick={() => { const n = Number(count); if (!n || n < 1) return toast.error("Enter a valid count."); const added = generateSerials(batch.id, Math.min(n, 500)); toast.success(`${added} serial numbers generated.`); }}>Generate serials</Button></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Serialized Packs (sample)</CardTitle><Link href={`/serialization?batch=${batch.id}`} className="text-sm text-teal-700 hover:underline">View all</Link></CardHeader><CardContent className="p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left font-medium">Serial</th><th className="px-4 py-3 text-left font-medium">Status</th><th className="px-4 py-3 text-left font-medium">Facility</th></tr></thead><tbody>{serials.slice(0, 8).map((s) => (<tr key={s.id} className="border-t border-slate-100"><td className="px-4 py-3"><Link href={`/serialization/${encodeURIComponent(s.id)}`} className="text-teal-700 hover:underline font-medium">{s.id}</Link></td><td className="px-4 py-3"><Badge status={s.status} /></td><td className="px-4 py-3 text-slate-600">{s.currentFacilityName || "—"}</td></tr>))}{serials.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">No serials generated yet.</td></tr>}</tbody></table></CardContent></Card>
        <Card><CardHeader><CardTitle>Shipment / Custody / Recall</CardTitle></CardHeader><CardContent className="space-y-4">
          <div><p className="text-sm font-medium text-slate-800 mb-2">Shipments</p>{shipments.length ? shipments.map((sh) => <Link key={sh.id} href={`/shipments/${sh.id}`} className="flex items-center justify-between p-2 rounded border border-slate-100 hover:bg-slate-50 mb-2"><span className="text-sm text-teal-700 font-medium">{sh.id}</span><Badge status={sh.status} /></Link>) : <p className="text-sm text-slate-500">No shipments linked.</p>}</div>
          <div><p className="text-sm font-medium text-slate-800 mb-2">Recall status</p>{recalls.length ? recalls.map((r) => <Link key={r.id} href={`/recalls/${r.id}`} className="flex items-center justify-between p-2 rounded border border-slate-100 hover:bg-slate-50"><span className="text-sm text-teal-700 font-medium">{r.reference}</span><Badge status={r.status} /></Link>) : <p className="text-sm text-slate-500">No recalls for this batch.</p>}</div>
          <div><p className="text-sm font-medium text-slate-800 mb-2">Recent custody events</p>{custody.slice(0, 4).map((c) => <div key={c.id} className="text-sm border-l-2 border-teal-200 pl-3 py-1 mb-2"><p className="text-slate-800">{c.fromOrgName || "Origin"} → {c.toOrgName}</p><p className="text-xs text-slate-500">{formatDateTime(c.transferDate)} • <Badge status={c.status} /></p></div>)}{custody.length === 0 && <p className="text-sm text-slate-500">No custody events found.</p>}</div>
        </CardContent></Card>
      </div>
    </div>
  );
}
