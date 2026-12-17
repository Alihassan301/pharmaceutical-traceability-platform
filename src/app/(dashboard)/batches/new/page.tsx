"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Input, Select } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { toast } from "sonner";

export default function NewBatchPage() {
  const router = useRouter();
  const products = useDb((s) => s.products);
  const addBatch = useDb((s) => s.addBatch);
  const [form, setForm] = useState({ batchNumber: "", productId: products[0]?.id || "", manufacturingDate: "", expiryDate: "", quantity: "1000", status: "created" as const });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!form.batchNumber) err.batchNumber = "Batch number is required.";
    if (!form.productId) err.productId = "Product is required.";
    if (!form.manufacturingDate) err.manufacturingDate = "Manufacturing date is required.";
    if (!form.expiryDate) err.expiryDate = "Expiry date is required.";
    if (form.manufacturingDate && form.expiryDate && form.expiryDate < form.manufacturingDate) err.expiryDate = "Expiry date must be after manufacturing date.";
    if (!form.quantity || Number(form.quantity) <= 0) err.quantity = "Quantity must be greater than 0.";
    setErrors(err); if (Object.keys(err).length) return;
    const p = products.find((x) => x.id === form.productId);
    const b = addBatch({ batchNumber: form.batchNumber, productId: form.productId, productName: p?.name || "", manufacturer: p?.manufacturer || "NovaPharm Manufacturing", manufacturerOrgId: p?.manufacturerOrgId || "org-mfg-1", manufacturingDate: form.manufacturingDate, expiryDate: form.expiryDate, quantity: Number(form.quantity), status: form.status, createdBy: "Current User" });
    toast.success("Batch created. You can now generate serial numbers.");
    router.push(`/batches/${b.id}`);
  }
  return (
    <div>
      <PageHeader title="Create Batch" description="Register a new production batch. API contract: POST /api/batches (confirmed)." />
      <Card><CardContent>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Batch number" error={errors.batchNumber}><Input value={form.batchNumber} onChange={(e) => set("batchNumber", e.target.value)} placeholder="e.g. AMX-2026-12-007" /></Field>
          <Field label="Product" error={errors.productId}><Select value={form.productId} onChange={(e) => set("productId", e.target.value)}><option value="">Select product</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
          <Field label="Manufacturing date" error={errors.manufacturingDate}><Input type="date" value={form.manufacturingDate} onChange={(e) => set("manufacturingDate", e.target.value)} /></Field>
          <Field label="Expiry date" error={errors.expiryDate}><Input type="date" value={form.expiryDate} onChange={(e) => set("expiryDate", e.target.value)} /></Field>
          <Field label="Quantity" error={errors.quantity}><Input type="number" min="1" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} /></Field>
          <Field label="Status"><Select value={form.status} onChange={(e) => set("status", e.target.value as any)}>{["created", "released", "in_transit", "quarantined"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</Select></Field>
          <div className="md:col-span-2 flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button><Button type="submit">Create batch</Button></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
