"use client";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { Select, Textarea, Input } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function QuarantinePage() {
  const quarantines = useDb((s) => s.quarantines);
  const batches = useDb((s) => s.batches);
  const addQuarantine = useDb((s) => s.addQuarantine);
  const release = useDb((s) => s.releaseQuarantine);
  const addAudit = useDb((s) => s.addAudit);
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ batchId: batches[0]?.id || "", reason: "", notes: "" });
  const submit = () => {
    const b = batches.find(x=>x.id===form.batchId); if(!b) return toast.error("Select a batch.");
    if(!form.reason.trim()) return toast.error("Reason is required.");
    const q = addQuarantine({ batchId: b.id, batchNumber: b.batchNumber, productName: b.productName, serialIds: [], reason: form.reason, initiatedBy: user?.name || "Demo User", notes: form.notes });
    addAudit({ action:"QUARANTINE_INITIATED", entityType:"batch", entityId:b.id, actorName:user?.name||"Demo User", actorRole:user?.role||"qa_officer", details:`Quarantine ${q.id} initiated for ${b.batchNumber}: ${form.reason}` });
    toast.success("Quarantine record created."); setOpen(false); setForm({ ...form, reason:"", notes:"" });
  };
  const doRelease = (id: string, batchNumber: string) => { release(id, user?.name || "Demo User"); addAudit({ action:"QUARANTINE_RELEASED", entityType:"quarantine", entityId:id, actorName:user?.name||"Demo User", actorRole:user?.role||"qa_officer", details:`Quarantine ${id} released for ${batchNumber}.` }); toast.success("Quarantine released (demo local state)."); };
  return (
    <div>
      <PageHeader title="Quarantine Management" description="Quarantine affected batches/packs and record QA release decisions." action={<Button onClick={()=>setOpen(true)}>Initiate quarantine</Button>} />
      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">QA-controlled workflow. Demo mode records local state only; no real disposition authority is applied.</div>
      <DataTable data={quarantines} searchPlaceholder="Search batch, product, reason..." searchKeys={["id","batchNumber","productName","reason","status","initiatedBy"]}
        columns={[
          { key:"id", header:"Quarantine ID", render:(r:any)=><span className="font-medium">{r.id}</span> },
          { key:"batchNumber", header:"Batch" },
          { key:"productName", header:"Product" },
          { key:"reason", header:"Reason" },
          { key:"initiatedBy", header:"Initiated By" },
          { key:"initiatedAt", header:"Initiated", render:(r:any)=>formatDateTime(r.initiatedAt) },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
          { key:"actions", header:"Action", sortable:false, render:(r:any)=> r.status === "active" ? <Button size="sm" variant="outline" onClick={()=>doRelease(r.id, r.batchNumber)}>Release</Button> : <span className="text-xs text-slate-500">{r.releaseAuthorizedBy ? `By ${r.releaseAuthorizedBy}` : "—"}</span> },
        ]} />
      <Modal open={open} onClose={()=>setOpen(false)} title="Initiate quarantine" footer={<><Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button variant="danger" onClick={submit}>Quarantine</Button></>}>
        <div className="space-y-4">
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Batch</label><Select value={form.batchId} onChange={e=>setForm({...form,batchId:e.target.value})}>{batches.map(b=><option key={b.id} value={b.id}>{b.batchNumber} — {b.productName}</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Reason</label><Input value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="Excursion, suspected counterfeit, damage..." /></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Notes</label><Textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} /></div>
        </div>
      </Modal>
    </div>
  );
}
