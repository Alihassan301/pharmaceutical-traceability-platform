"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Input, Select } from "@/components/common/input";
import { toast } from "sonner";

export default function FacilityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const facility = useDb((s) => s.facilities.find((f) => f.id === id));
  const shipments = useDb((s) => s.shipments.filter((sh) => sh.originFacilityId === id || sh.destinationFacilityId === id));
  const custody = useDb((s) => s.custody.filter((c) => c.fromFacilityId === id || c.toFacilityId === id));
  const update = useDb((s) => s.updateFacility);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>(null);
  if (!facility) return <div><PageHeader title="Facility not found" description="No facility with this ID." action={<Link href="/facilities"><Button variant="outline">Back</Button></Link>} /></div>;
  const save = () => { update(facility.id, { ...form, lat: form.lat?Number(form.lat):undefined, lng: form.lng?Number(form.lng):undefined }); setEditing(false); toast.success("Facility updated."); };
  return (
    <div className="space-y-6">
      <PageHeader title={facility.name} description={`${facility.type.replace(/_/g," ")} • ${facility.orgName}`} action={<div className="flex gap-2"><Button variant="outline" onClick={()=>{setForm({...facility}); setEditing(true);}}>Edit</Button><Link href="/facilities"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={facility.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Type</p><p className="font-semibold mt-1 capitalize">{facility.type.replace(/_/g," ")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Shipments</p><p className="text-2xl font-bold mt-1">{shipments.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Custody Events</p><p className="text-2xl font-bold mt-1">{custody.length}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Facility Details</CardTitle></CardHeader><CardContent>
          {!editing ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">{([["Name",facility.name],["Organization",facility.orgName],["Type",facility.type],["Address",facility.address],["City",facility.city],["Country",facility.country],["License",facility.licenseNumber],["Contact",facility.contactName],["Phone",facility.contactPhone],["Coordinates", facility.lat!=null?`${facility.lat}, ${facility.lng}`:"—"]]).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{String(v||"—")}</p></div>)}</div> :
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Name"><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></Field>
            <Field label="Type"><Select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{["manufacturer","distributor","pharmacy","warehouse","hospital","logistics_hub"].map(t=><option key={t} value={t}>{t}</option>)}</Select></Field>
            <Field label="Organization"><Input value={form.orgName} onChange={e=>setForm({...form,orgName:e.target.value})} /></Field>
            <Field label="Status"><Select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="active">active</option><option value="inactive">inactive</option></Select></Field>
            <Field label="Address"><Input value={form.address||""} onChange={e=>setForm({...form,address:e.target.value})} /></Field>
            <Field label="City"><Input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} /></Field>
            <Field label="License"><Input value={form.licenseNumber||""} onChange={e=>setForm({...form,licenseNumber:e.target.value})} /></Field>
            <Field label="Phone"><Input value={form.contactPhone||""} onChange={e=>setForm({...form,contactPhone:e.target.value})} /></Field>
            <div className="md:col-span-2 flex justify-end gap-2"><Button variant="outline" onClick={()=>setEditing(false)}>Cancel</Button><Button onClick={save}>Save</Button></div>
          </div>}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Related Shipments</CardTitle></CardHeader><CardContent className="space-y-2">{shipments.slice(0,8).map(s=><Link key={s.id} href={`/shipments/${s.id}`} className="block p-3 rounded-lg border border-slate-100 hover:bg-slate-50"><div className="flex justify-between"><span className="text-sm font-medium text-teal-700">{s.id}</span><Badge status={s.status} /></div><p className="text-xs text-slate-500 mt-1">{s.originName} → {s.destinationName}</p></Link>)}{shipments.length===0 && <p className="text-sm text-slate-500">No shipments linked to this facility.</p>}</CardContent></Card>
      </div>
    </div>
  );
}
