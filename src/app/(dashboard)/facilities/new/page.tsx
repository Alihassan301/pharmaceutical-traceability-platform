"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/stores/db";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Input, Select } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { toast } from "sonner";

export default function NewFacilityPage() {
  const router = useRouter();
  const addFacility = useDb((s) => s.addFacility);
  const [form, setForm] = useState({ name:"", type:"pharmacy", orgId:"org-new", orgName:"", address:"", city:"", country:"Pakistan", lat:"", lng:"", licenseNumber:"", contactName:"", contactEmail:"", contactPhone:"", status:"active" as const });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.orgName || !form.city) return toast.error("Name, organization, and city are required.");
    const f = addFacility({
      name: form.name,
      type: form.type as any,
      address: form.address,
      city: form.city,
      country: form.country,
      organizationId: form.orgId || "org-new",
      organizationName: form.orgName,
      orgId: form.orgId,
      orgName: form.orgName,
      latitude: form.lat ? Number(form.lat) : undefined,
      longitude: form.lng ? Number(form.lng) : undefined,
      lat: form.lat ? Number(form.lat) : undefined,
      lng: form.lng ? Number(form.lng) : undefined,
      licenseNumber: form.licenseNumber,
      contactName: form.contactName,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone,
      operatingStatus: "active",
      status: "active",
    });
    toast.success(`Facility ${f.name} created.`);
    router.push(`/facilities/${f.id}`);
  };
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Add Facility" description="Register a facility/location in the traceability network (demo local record)." />
      <Card><CardContent className="p-6"><form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Facility name" required><Input value={form.name} onChange={e=>set("name",e.target.value)} /></Field>
        <Field label="Type" required><Select value={form.type} onChange={e=>set("type",e.target.value)}>{["manufacturer","distributor","pharmacy","warehouse","hospital","logistics_hub"].map(t=><option key={t} value={t}>{t.replace(/_/g," ")}</option>)}</Select></Field>
        <Field label="Organization name" required><Input value={form.orgName} onChange={e=>set("orgName",e.target.value)} /></Field>
        <Field label="Organization ID"><Input value={form.orgId} onChange={e=>set("orgId",e.target.value)} /></Field>
        <Field label="Address"><Input value={form.address} onChange={e=>set("address",e.target.value)} /></Field>
        <Field label="City" required><Input value={form.city} onChange={e=>set("city",e.target.value)} /></Field>
        <Field label="Country"><Input value={form.country} onChange={e=>set("country",e.target.value)} /></Field>
        <Field label="License number"><Input value={form.licenseNumber} onChange={e=>set("licenseNumber",e.target.value)} /></Field>
        <Field label="Latitude"><Input type="number" step="any" value={form.lat} onChange={e=>set("lat",e.target.value)} /></Field>
        <Field label="Longitude"><Input type="number" step="any" value={form.lng} onChange={e=>set("lng",e.target.value)} /></Field>
        <Field label="Contact name"><Input value={form.contactName} onChange={e=>set("contactName",e.target.value)} /></Field>
        <Field label="Contact email"><Input type="email" value={form.contactEmail} onChange={e=>set("contactEmail",e.target.value)} /></Field>
        <Field label="Contact phone"><Input value={form.contactPhone} onChange={e=>set("contactPhone",e.target.value)} /></Field>
        <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>router.back()}>Cancel</Button><Button type="submit">Create facility</Button></div>
      </form></CardContent></Card>
    </div>
  );
}
