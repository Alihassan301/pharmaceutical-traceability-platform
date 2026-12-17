"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Input, Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function AggregationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const agg = useDb((s) => s.aggregations.find((a) => a.id === id));
  const serials = useDb((s) => s.serials);
  const cases = useDb((s) => s.aggregations.filter((a) => a.containerType === "case"));
  const pack = useDb((s) => s.packContainer);
  const unpack = useDb((s) => s.unpackContainer);
  const [childId, setChildId] = useState("");
  const available = useMemo(() => {
    if (!agg) return [];
    if (agg.containerType === "case") return serials.filter((s) => s.batchId === agg.batchId && s.parentContainerId !== agg.id && !["quarantined","recalled","expired","decommissioned"].includes(s.status)).slice(0, 200);
    return cases.filter((c) => c.id !== agg.id && c.parentContainerId !== agg.id && c.status !== "quarantined");
  }, [agg, serials, cases]);
  if (!agg) return <div><PageHeader title="Container not found" description="No aggregation container with this ID." action={<Link href="/aggregation"><Button variant="outline">Back</Button></Link>} /></div>;
  const children = agg.containerType === "case" ? serials.filter((s) => agg.childIds.includes(s.id)) : cases.filter((c) => agg.childIds.includes(c.id));
  const doPack = () => {
    if (!childId) return toast.error("Select an item to pack.");
    const res = pack(agg.id, [childId]);
    if (!res.ok) return toast.error(res.error || "Unable to pack.");
    toast.success(`Packed ${childId} into ${agg.id}.`);
    setChildId("");
  };
  const doUnpack = (cid: string) => {
    const res = unpack(agg.id, cid);
    if (!res.ok) return toast.error(res.error || "Unable to unpack.");
    toast.success(`Unpacked ${cid}.`);
  };
  return (
    <div className="space-y-6">
      <PageHeader title={agg.id} description={`${agg.containerType.toUpperCase()} container • ${agg.productName || "No product bound"}`} action={<Link href="/aggregation"><Button variant="outline">Back</Button></Link>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Type</p><p className="text-xl font-bold mt-1 capitalize">{agg.containerType}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={agg.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Children</p><p className="text-xl font-bold mt-1">{agg.childIds.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Facility</p><p className="font-semibold mt-1">{agg.facilityName}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Container Contents</CardTitle></CardHeader><CardContent>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <Select value={childId} onChange={e=>setChildId(e.target.value)} className="flex-1"><option value="">Select {agg.containerType === "case" ? "serial" : "case"} to pack...</option>{available.map((a:any)=><option key={a.id} value={a.id}>{a.id}{a.productName ? ` — ${a.productName}` : ""}</option>)}</Select>
            <Button onClick={doPack}>Pack item</Button>
          </div>
          {agg.containerType === "pallet" && <p className="text-xs text-slate-500 mb-3">Pallets contain cases. To pack serials, open the case.</p>}
          <div className="border border-slate-200 rounded-lg overflow-hidden overflow-x-auto scrollbar-thin"><table className="w-full text-sm min-w-[480px]"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left font-medium whitespace-nowrap">Child ID</th><th className="px-4 py-3 text-left font-medium whitespace-nowrap">Type/Status</th><th className="px-4 py-3 text-left font-medium whitespace-nowrap">Action</th></tr></thead><tbody>
            {children.map((c:any)=>(<tr key={c.id} className="border-t border-slate-100"><td className="px-4 py-3">{agg.containerType === "case" ? <Link href={`/serialization/${encodeURIComponent(c.id)}`} className="text-teal-700 hover:underline font-medium">{c.id}</Link> : <Link href={`/aggregation/${c.id}`} className="text-teal-700 hover:underline font-medium">{c.id}</Link>}</td><td className="px-4 py-3"><Badge status={c.status} /></td><td className="px-4 py-3"><Button size="sm" variant="outline" onClick={()=>doUnpack(c.id)}>Unpack</Button></td></tr>))}
            {children.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">No children packed. Add items using the selector above.</td></tr>}
          </tbody></table></div>
          <p className="text-xs text-slate-500 mt-3">Validation: duplicates, already-assigned items, and quarantined/recalled/expired items are blocked in demo logic.</p>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Details & History</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="text-sm space-y-2">{[["Container", agg.id],["Batch", agg.batchNumber || "—"],["Product", agg.productName || "—"],["Parent", agg.parentContainerId || "None"],["Created by", agg.createdBy],["Created", formatDateTime(agg.createdAt)]].map(([k,v])=><div key={k} className="flex justify-between gap-3"><span className="text-slate-500">{k}</span><span className="font-medium text-slate-900 text-right break-all">{v}</span></div>)}</div>
          <div><p className="text-sm font-medium text-slate-800 mb-2">History</p><div className="space-y-2">{agg.history.slice().reverse().map(h=><div key={h.id} className="text-xs border-l-2 border-teal-200 pl-3 py-1"><p className="text-slate-800 font-medium capitalize">{h.action}</p><p className="text-slate-600">{h.description}</p><p className="text-slate-400">{formatDateTime(h.timestamp)} • {h.actor}</p></div>)}</div></div>
        </CardContent></Card>
      </div>
    </div>
  );
}
