"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Input, Select, Textarea } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { isMockMode } from "@/lib/api/mode";
import { recallApi } from "@/lib/api/services";
import { toast } from "sonner";

export default function NewRecallPage() {
  const router = useRouter();
  const products = useDb((s) => s.products);
  const batches = useDb((s) => s.batches);
  const facilities = useDb((s) => s.facilities);
  const addRecall = useDb((s) => s.addRecall);
  const addAudit = useDb((s) => s.addAudit);
  const addNotification = useDb((s) => s.addNotification);
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState({ reference: `RCL-2026-${Math.floor(100+Math.random()*900)}`, productId: products[0]?.id || "", batchId: "", severity: "class_ii", reason: "", scopeType: "batch", facilityId: "" });
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p=>p.id===form.productId); const batch = batches.find(b=>b.id===form.batchId); const facility = facilities.find(f=>f.id===form.facilityId);
    if (!product || !form.reason.trim()) return toast.error("Product and reason are required.");
    if (form.scopeType === "batch" && !batch) return toast.error("Select a batch for batch-scope recall.");
    setLoading(true);
    try {
      const payload = { reference: form.reference, productId: product.id, productName: product.name, batchIds: batch ? [batch.id] : [], batchNumbers: batch ? [batch.batchNumber] : [], description: form.reason, reason: form.reason, severity: form.severity as any, scopeType: form.scopeType as any, initiatedBy: user?.name || "Demo User" };
      if (!isMockMode()) {
        await recallApi.create(payload); // confirmed contract: POST /api/recalls
        toast.success("Recall created via backend API.");
      } else {
        const recall = addRecall(payload);
        addAudit({ action:"RECALL_INITIATED", entityType:"recall", entityId: recall.id, actorName:user?.name||"Demo User", actorRole:user?.role||"qa_officer", details:`Recall ${recall.reference} initiated for ${product.name}. Reason: ${form.reason}` });
        addNotification({ type:"recall_issued", severity:"critical", title:`Recall initiated: ${recall.reference}`, message:`${product.name} recall initiated (${form.severity.replace(/_/g," ")}).` });
        toast.success("Recall initiated (demo local state).");
      }
      router.push("/recalls");
    } catch (err: any) { toast.error(err?.message || "Failed to create recall."); }
    finally { setLoading(false); }
  };
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Initiate Recall" description="Create a recall scope for product, batch, serial, or facility. This is a safety-critical action." />
      <Card><CardContent className="p-6">
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Reference" required><Input value={form.reference} onChange={e=>setForm({...form,reference:e.target.value})} /></Field>
          <Field label="Severity" required><Select value={form.severity} onChange={e=>setForm({...form,severity:e.target.value})}><option value="class_i">Class I (critical)</option><option value="class_ii">Class II</option><option value="class_iii">Class III</option></Select></Field>
          <Field label="Product" required><Select value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
          <Field label="Scope type" required><Select value={form.scopeType} onChange={e=>setForm({...form,scopeType:e.target.value})}><option value="batch">Batch</option><option value="product">Product</option><option value="serial">Serial</option><option value="facility">Facility</option></Select></Field>
          <Field label="Batch (for batch scope)"><Select value={form.batchId} onChange={e=>setForm({...form,batchId:e.target.value})}><option value="">Select batch...</option>{batches.filter(b=>!form.productId || b.productId===form.productId).map(b=><option key={b.id} value={b.id}>{b.batchNumber}</option>)}</Select></Field>
          <Field label="Facility (optional)"><Select value={form.facilityId} onChange={e=>setForm({...form,facilityId:e.target.value})}><option value="">None / all affected</option>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></Field>
          <div className="md:col-span-2"><Field label="Reason" required><Textarea value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} rows={4} placeholder="Describe the recall reason and risk..." /></Field></div>
          <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>router.back()}>Cancel</Button><Button type="submit" variant="danger" disabled={loading}>{loading?"Submitting...":"Initiate recall"}</Button></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
