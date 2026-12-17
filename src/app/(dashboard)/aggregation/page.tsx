"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { Input, Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function AggregationPage() {
  const aggs = useDb((s) => s.aggregations);
  const batches = useDb((s) => s.batches);
  const facilities = useDb((s) => s.facilities);
  const addAggregation = useDb((s) => s.addAggregation);
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ containerType: "case" as "case"|"pallet", batchId: batches[0]?.id || "", facilityId: facilities[0]?.id || "" });
  const filtered = useMemo(() => aggs.filter((a) => (status === "all" || a.status === status) && (type === "all" || a.containerType === type)), [aggs, status, type]);
  const create = () => {
    const b = batches.find(x=>x.id===form.batchId); const f = facilities.find(x=>x.id===form.facilityId);
    if (!b || !f) return toast.error("Select batch and facility.");
    const agg = addAggregation({ containerType: form.containerType, batchId: b.id, batchNumber: b.batchNumber, productName: b.productName, facilityId: f.id, facilityName: f.name, status: "open", childIds: [], createdBy: user?.name || "Demo User" });
    toast.success(`${form.containerType === "case" ? "Case" : "Pallet"} ${agg.id} created.`);
    setOpen(false);
  };
  return (
    <div>
      <PageHeader title="Aggregation Management" description="Manage case/pallet container relationships for traceability and packing operations." action={<Button onClick={() => setOpen(true)}>Create container</Button>} />
      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">Demo mode: aggregation changes are stored locally. API contract for real aggregation operations is <code className="font-mono">POST /api/aggregations</code> (confirmed) with additional pack/unpack endpoints pending backend confirmation.</div>
      <DataTable data={filtered} searchPlaceholder="Search container, batch, product..." searchKeys={["id","batchNumber","productName","facilityName","status","containerType"]}
        filters={<div className="flex gap-2 flex-col sm:flex-row"><Select value={type} onChange={e=>setType(e.target.value)} className="sm:w-36"><option value="all">All types</option><option value="case">Case</option><option value="pallet">Pallet</option></Select><Select value={status} onChange={e=>setStatus(e.target.value)} className="sm:w-40"><option value="all">All statuses</option><option value="open">Open</option><option value="sealed">Sealed</option><option value="shipped">Shipped</option><option value="quarantined">Quarantined</option></Select></div>}
        columns={[
          { key:"id", header:"Container ID", render:(r:any)=><Link href={`/aggregation/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.id}</Link> },
          { key:"containerType", header:"Type", render:(r:any)=><span className="capitalize">{r.containerType}</span> },
          { key:"batchNumber", header:"Batch", render:(r:any)=> r.batchNumber ? <Link href={`/batches/${r.batchId}`} className="hover:underline">{r.batchNumber}</Link> : "—" },
          { key:"childCount", header:"Children" },
          { key:"facilityName", header:"Facility" },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
          { key:"createdAt", header:"Created", render:(r:any)=>formatDateTime(r.createdAt) },
        ]} />
      <Modal open={open} onClose={()=>setOpen(false)} title="Create aggregation container" footer={<><Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={create}>Create container</Button></>}>
        <div className="space-y-4">
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Container type</label><Select value={form.containerType} onChange={e=>setForm({...form, containerType: e.target.value as any})}><option value="case">Case</option><option value="pallet">Pallet</option></Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Batch</label><Select value={form.batchId} onChange={e=>setForm({...form, batchId: e.target.value})}>{batches.map(b=><option key={b.id} value={b.id}>{b.batchNumber} — {b.productName}</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Facility</label><Select value={form.facilityId} onChange={e=>setForm({...form, facilityId: e.target.value})}>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></div>
          <p className="text-xs text-slate-500">After creation, open the container to pack serials (case) or cases (pallet).</p>
        </div>
      </Modal>
    </div>
  );
}
