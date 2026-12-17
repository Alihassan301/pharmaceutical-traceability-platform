"use client";
import Link from "next/link";
import { useMemo, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select, Input } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { Modal } from "@/components/common/modal";
import { toast } from "sonner";

function SerializationInner() {
  const sp = useSearchParams();
  const serials = useDb((s) => s.serials);
  const batches = useDb((s) => s.batches);
  const generateSerials = useDb((s) => s.generateSerials);
  const [batch, setBatch] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [gBatch, setGBatch] = useState(batches[0]?.id || "");
  const [count, setCount] = useState("25");
  useEffect(() => { const b = sp.get("batch"); if (b) setBatch(b); }, [sp]);
  const filtered = useMemo(() => serials.filter((s) => (batch === "all" || s.batchId === batch) && (status === "all" || s.status === status)), [serials, batch, status]);
  const q = sp.get("serial") || sp.get("q") || "";
  return (
    <div>
      <PageHeader title="Serialization Management" description="Generate and track serialized medicine packs across the supply chain." action={<Button onClick={() => setOpen(true)}>Generate serials</Button>} />
      {q && <div className="mb-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-sm text-teal-800">Showing results for search: <strong>{q}</strong>. Use table search to filter further.</div>}
      <DataTable data={filtered} searchPlaceholder="Search serial, batch, product..." searchKeys={["id", "batchNumber", "productName", "currentFacilityName", "status"]}
        filters={<div className="flex gap-2 flex-col sm:flex-row"><Select value={batch} onChange={(e) => setBatch(e.target.value)} className="sm:w-56"><option value="all">All batches</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber}</option>)}</Select><Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44"><option value="all">All statuses</option>{["generated", "packed", "in_transit", "delivered", "verified", "recalled", "quarantined", "expired", "decommissioned"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</Select></div>}
        columns={[
          { key: "id", header: "Serial Number", render: (r: any) => <Link href={`/serialization/${encodeURIComponent(r.id)}`} className="font-medium text-teal-700 hover:underline">{r.id}</Link> },
          { key: "batchNumber", header: "Batch", render: (r: any) => <Link href={`/batches/${r.batchId}`} className="text-slate-700 hover:underline">{r.batchNumber}</Link> },
          { key: "productName", header: "Product" },
          { key: "status", header: "Status", render: (r: any) => <Badge status={r.status} /> },
          { key: "currentFacilityName", header: "Current Facility", render: (r: any) => r.currentFacilityName || "—" },
          { key: "lastVerifiedAt", header: "Last Verified", render: (r: any) => formatDateTime(r.lastVerifiedAt) },
        ]} />
      <Modal open={open} onClose={() => setOpen(false)} title="Generate serial numbers" footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { if (!gBatch) return toast.error("Select a batch"); const n = Number(count); if (!n || n < 1) return toast.error("Enter valid count"); const added = generateSerials(gBatch, Math.min(n, 500)); toast.success(`${added} serial numbers generated`); setOpen(false); }}>Generate</Button></>}>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Generate serialized pack IDs for a production batch. In production this is handled by the backend serialization service.</p>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Batch</label><Select value={gBatch} onChange={(e) => setGBatch(e.target.value)}>{batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber} — {b.productName}</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Count (max 500 demo)</label><Input type="number" min="1" max="500" value={count} onChange={(e) => setCount(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
}

export default function SerializationPage() {
  return <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading serialization...</div>}><SerializationInner /></Suspense>;
}
