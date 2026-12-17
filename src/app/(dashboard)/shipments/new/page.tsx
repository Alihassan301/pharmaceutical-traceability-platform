"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Input, Select, Textarea } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { toast } from "sonner";

export default function NewShipmentPage() {
  const router = useRouter();
  const batches = useDb((s) => s.batches);
  const facilities = useDb((s) => s.facilities);
  const addShipment = useDb((s) => s.addShipment);
  const addAudit = useDb((s) => s.addAudit);
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState({ batchId: batches[0]?.id || "", originFacilityId: "fac-1", destinationFacilityId: "fac-2", carrier: "CoolTrans Logistics", dispatchDate: "", expectedArrival: "", notes: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const batch = batches.find(b=>b.id===form.batchId); const origin = facilities.find(f=>f.id===form.originFacilityId); const dest = facilities.find(f=>f.id===form.destinationFacilityId);
    if (!batch || !origin || !dest) return toast.error("Select batch, origin and destination.");
    if (origin.id === dest.id) return toast.error("Origin and destination must differ.");
    if (form.expectedArrival && form.dispatchDate && new Date(form.expectedArrival) < new Date(form.dispatchDate)) return toast.error("ETA cannot be before dispatch.");
    const shipment = addShipment({
      originFacilityId: origin.id,
      originFacilityName: origin.name,
      destinationFacilityId: dest.id,
      destinationFacilityName: dest.name,
      dispatchDate: form.dispatchDate || undefined,
      expectedArrival: form.expectedArrival || undefined,
      carrier: form.carrier || "Carrier",
      vehicleInfo: "",
      originName: origin.name,
      destinationName: dest.name,
      custodianOrgId: user?.organizationId || user?.orgId || origin.organizationId || origin.orgId,
      custodianName: form.carrier || user?.organizationName || user?.orgName || origin.organizationName || "Carrier",
      notes: form.notes,
      productIds: [batch.productId],
      batchIds: [batch.id],
      containerIds: [],
      serialCount: 0,
      status: "created",
      temperatureMonitoring: "no_sensor",
      createdBy: user?.name || "Demo User",
    });
    addAudit({ action:"SHIPMENT_CREATED", entityType:"shipment", entityId: shipment.id, actorName: user?.name || "Demo User", actorRole: user?.role || "manufacturer", details:`Shipment ${shipment.id} created for batch ${batch.batchNumber} (${origin.name} -> ${dest.name})` });
    toast.success(`Shipment ${shipment.id} created.`);
    router.push(`/shipments/${shipment.id}`);
  };
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Create Shipment" description="Create a shipment and prepare it for custody transfer." />
      <Card><CardContent className="p-6">
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Batch" required><Select value={form.batchId} onChange={e=>setForm({...form,batchId:e.target.value})}>{batches.map(b=><option key={b.id} value={b.id}>{b.batchNumber} — {b.productName}</option>)}</Select></Field>
          <Field label="Carrier / custodian"><Input value={form.carrier} onChange={e=>setForm({...form,carrier:e.target.value})} /></Field>
          <Field label="Origin facility" required><Select value={form.originFacilityId} onChange={e=>setForm({...form,originFacilityId:e.target.value})}>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></Field>
          <Field label="Destination facility" required><Select value={form.destinationFacilityId} onChange={e=>setForm({...form,destinationFacilityId:e.target.value})}>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></Field>
          <Field label="Dispatch date/time"><Input type="datetime-local" value={form.dispatchDate} onChange={e=>setForm({...form,dispatchDate:e.target.value})} /></Field>
          <Field label="Expected arrival"><Input type="datetime-local" value={form.expectedArrival} onChange={e=>setForm({...form,expectedArrival:e.target.value})} /></Field>
          <div className="md:col-span-2"><Field label="Notes"><Textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} /></Field></div>
          <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>router.back()}>Cancel</Button><Button type="submit">Create shipment</Button></div>
        </form>
      </CardContent></Card>
    </div>
  );
}
