"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Input, Textarea, Select } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { toast } from "sonner";

export default function NewProductPage() {
  const router = useRouter();
  const addProduct = useDb(s=>s.addProduct);
  const [form, setForm] = useState({ name:"", genericName:"", brandName:"", manufacturer:"NovaPharm Manufacturing", description:"", dosageForm:"Tablet", strength:"", packagingInfo:"", storageMinC:"2", storageMaxC:"8", shelfLifeMonths:"24", regulatoryInfo:"", status:"active" as const });
  const [errors, setErrors] = useState<Record<string,string>>({});
  const set = (k:string,v:string)=>setForm(f=>({...f,[k]:v}));

  function submit(e:React.FormEvent){
    e.preventDefault();
    const err:Record<string,string>={};
    if(!form.name) err.name="Product name is required.";
    if(!form.genericName) err.genericName="Generic name is required.";
    if(!form.strength) err.strength="Strength is required.";
    if(form.storageMinC===""||form.storageMaxC==="") err.storage="Storage range is required.";
    if(Number(form.storageMinC) > Number(form.storageMaxC)) err.storage="Min temperature cannot exceed max.";
    setErrors(err);
    if(Object.keys(err).length) return;
    const p = addProduct({ ...form, manufacturerOrgId:"org-mfg-1", storageMinC:Number(form.storageMinC), storageMaxC:Number(form.storageMaxC), shelfLifeMonths:Number(form.shelfLifeMonths||0) });
    toast.success("Product created.");
    router.push(`/products/${p.id}`);
  }

  return (
    <div>
      <PageHeader title="Add Product" description="Register a pharmaceutical product with storage and regulatory details." />
      <Card><CardContent>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Product name" error={errors.name}><Input value={form.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Amoxicillin 500mg Capsules" /></Field>
          <Field label="Generic name" error={errors.genericName}><Input value={form.genericName} onChange={e=>set("genericName",e.target.value)} /></Field>
          <Field label="Brand name"><Input value={form.brandName} onChange={e=>set("brandName",e.target.value)} /></Field>
          <Field label="Manufacturer"><Input value={form.manufacturer} onChange={e=>set("manufacturer",e.target.value)} /></Field>
          <div className="md:col-span-2"><Field label="Description"><Textarea value={form.description} onChange={e=>set("description",e.target.value)} /></Field></div>
          <Field label="Dosage form"><Select value={form.dosageForm} onChange={e=>set("dosageForm",e.target.value)}>{["Tablet","Capsule","Injection","Vial","Syrup","Cream","Drops"].map(x=><option key={x}>{x}</option>)}</Select></Field>
          <Field label="Strength" error={errors.strength}><Input value={form.strength} onChange={e=>set("strength",e.target.value)} placeholder="e.g. 500mg" /></Field>
          <Field label="Packaging information"><Input value={form.packagingInfo} onChange={e=>set("packagingInfo",e.target.value)} /></Field>
          <Field label="Shelf life (months)"><Input type="number" min="1" value={form.shelfLifeMonths} onChange={e=>set("shelfLifeMonths",e.target.value)} /></Field>
          <Field label="Storage min (°C)" error={errors.storage}><Input type="number" value={form.storageMinC} onChange={e=>set("storageMinC",e.target.value)} /></Field>
          <Field label="Storage max (°C)"><Input type="number" value={form.storageMaxC} onChange={e=>set("storageMaxC",e.target.value)} /></Field>
          <Field label="Regulatory information"><Input value={form.regulatoryInfo} onChange={e=>set("regulatoryInfo",e.target.value)} placeholder="e.g. DRAP Reg #..." /></Field>
          <Field label="Status"><Select value={form.status} onChange={e=>set("status",e.target.value as any)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="discontinued">Discontinued</option></Select></Field>
          <div className="md:col-span-2 flex gap-2 justify-end pt-2">
            <Button type="button" variant="outline" onClick={()=>router.back()}>Cancel</Button>
            <Button type="submit">Create product</Button>
          </div>
        </form>
      </CardContent></Card>
    </div>
  );
}
