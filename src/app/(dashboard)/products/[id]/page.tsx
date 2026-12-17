"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Input, Textarea, Select } from "@/components/common/input";
import { formatDate, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const product = useDb((s) => s.products.find((p) => p.id === id));
  const batches = useDb((s) => s.batches.filter((b) => b.productId === id));
  const update = useDb((s) => s.updateProduct);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>(null);
  if (!product) return <div><PageHeader title="Product not found" description="No product with this ID." action={<Link href="/products"><Button variant="outline">Back</Button></Link>} /></div>;
  const startEdit = () => { setForm({ ...product }); setEditing(true); };
  const save = () => {
    if (!form.name || !form.genericName) return toast.error("Name and generic name are required.");
    if (Number(form.storageMinC) > Number(form.storageMaxC)) return toast.error("Storage min cannot exceed max.");
    update(product.id, { ...form, storageMinC: Number(form.storageMinC), storageMaxC: Number(form.storageMaxC), shelfLifeMonths: Number(form.shelfLifeMonths) });
    setEditing(false); toast.success("Product updated.");
  };
  return (
    <div className="space-y-6">
      <PageHeader title={product.name} description={`Product ID: ${product.id}`} action={<div className="flex gap-2"><Button variant="outline" onClick={startEdit}>Edit</Button><Link href="/products"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={product.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Storage Range</p><p className="text-xl font-bold mt-1">{product.storageMinC}°C to {product.storageMaxC}°C</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Shelf Life</p><p className="text-xl font-bold mt-1">{product.shelfLifeMonths} months</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Batches</p><p className="text-xl font-bold mt-1">{batches.length}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Product Details</CardTitle></CardHeader><CardContent>
          {!editing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[["Generic name", product.genericName], ["Brand name", product.brandName], ["Manufacturer", product.manufacturer], ["Dosage form", product.dosageForm], ["Strength", product.strength], ["Packaging", product.packagingInfo], ["Regulatory info", product.regulatoryInfo], ["Created", formatDateTime(product.createdAt)], ["Updated", formatDateTime(product.updatedAt)]].map(([k, v]) => (<div key={String(k)}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{v as string}</p></div>))}
              <div className="sm:col-span-2"><p className="text-slate-500">Description</p><p className="font-medium text-slate-900 mt-0.5">{product.description}</p></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Product name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Generic name"><Input value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} /></Field>
              <Field label="Brand name"><Input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} /></Field>
              <Field label="Strength"><Input value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} /></Field>
              <Field label="Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="discontinued">Discontinued</option></Select></Field>
              <Field label="Storage min °C"><Input type="number" value={form.storageMinC} onChange={(e) => setForm({ ...form, storageMinC: e.target.value })} /></Field>
              <Field label="Storage max °C"><Input type="number" value={form.storageMaxC} onChange={(e) => setForm({ ...form, storageMaxC: e.target.value })} /></Field>
              <div className="md:col-span-2"><Field label="Description"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field></div>
              <div className="md:col-span-2 flex gap-2 justify-end"><Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button><Button onClick={save}>Save changes</Button></div>
            </div>
          )}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Batch History</CardTitle></CardHeader><CardContent className="space-y-2">{batches.map((b) => (<Link key={b.id} href={`/batches/${b.id}`} className="block p-3 rounded-lg border border-slate-100 hover:bg-slate-50"><div className="flex justify-between gap-2"><span className="font-medium text-teal-700 text-sm">{b.batchNumber}</span><Badge status={b.status} /></div><p className="text-xs text-slate-500 mt-1">Qty {b.quantity.toLocaleString()} • Exp {formatDate(b.expiryDate)}</p></Link>))}{batches.length === 0 && <p className="text-sm text-slate-500">No batches for this product.</p>}</CardContent></Card>
      </div>
    </div>
  );
}
