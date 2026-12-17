"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select, Textarea } from "@/components/common/input";
import { Modal } from "@/components/common/modal";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const shipment = useDb((s) => s.shipments.find((x) => x.id === id));
  const batches = useDb((s) => s.batches);
  const facilities = useDb((s) => s.facilities);
  const custody = useDb((s) => s.custody.filter((c) => c.shipmentId === id || c.entityId === id));
  const readings = useDb((s) => s.readings.filter((r) => r.shipmentId === id).slice(0, 20));
  const updateStatus = useDb((s) => s.updateShipmentStatus);
  const transfer = useDb((s) => s.transferShipment);
  const addAudit = useDb((s) => s.addAudit);
  const addNotification = useDb((s) => s.addNotification);
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [toFacilityId, setToFacilityId] = useState("");
  const [notes, setNotes] = useState("");
  if (!shipment) return <div><PageHeader title="Shipment not found" description="No shipment with this ID." action={<Link href="/shipments"><Button variant="outline">Back</Button></Link>} /></div>;
  const shipBatches = batches.filter((b) => shipment.batchIds.includes(b.id));
  const doTransfer = () => {
    const to = facilities.find((f) => f.id === toFacilityId);
    if (!to) return toast.error("Select destination facility.");
    const from = facilities.find((f) => f.id === shipment.originFacilityId);
    transfer(shipment.id, { toOrgId: to.organizationId, toOrgName: to.organizationName, toFacilityId: to.id, toFacilityName: to.name, notes, actor: user?.name || "Demo User", actorRole: user?.role || "manufacturer", fromOrgId: from?.organizationId, fromOrgName: from?.organizationName, fromFacilityId: from?.id, fromFacilityName: from?.name });
    updateStatus(shipment.id, "in_transit");
    addAudit({ action: "CUSTODY_TRANSFER_INITIATED", entityType: "shipment", entityId: shipment.id, actorName: user?.name || "Demo User", actorRole: user?.role || "manufacturer", details: `Custody transfer initiated for ${shipment.id} to ${to.name}. Notes: ${notes || "none"}` });
    addNotification({ type:"system", severity:"info", title:"Custody transfer initiated", message:`Shipment ${shipment.id} transfer to ${to.name} is pending confirmation (demo).` });
    toast.success("Custody transfer recorded (demo). POST /api/shipments/{id}/transfer contract used by API service in real mode.");
    setOpen(false); setNotes("");
  };
  const mark = (status: any, label: string) => { updateStatus(shipment.id, status); addAudit({ action:`SHIPMENT_${String(status).toUpperCase()}`, entityType:"shipment", entityId: shipment.id, actorName: user?.name || "Demo User", actorRole: user?.role || "manufacturer", details:`Shipment ${shipment.id} marked ${label}.` }); toast.success(`Shipment marked ${label}.`); };
  return (
    <div className="space-y-6">
      <PageHeader title={`Shipment ${shipment.id}`} description={`${shipment.originFacilityName || shipment.originName} → ${shipment.destinationFacilityName || shipment.destinationName}`} action={<div className="flex gap-2 flex-wrap"><Button variant="outline" onClick={()=>setOpen(true)}>Transfer custody</Button><Link href="/shipments"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={shipment.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Carrier / Custodian</p><p className="font-semibold mt-1">{shipment.carrier || shipment.custodianName}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Dispatch</p><p className="font-semibold mt-1">{formatDateTime(shipment.dispatchDate)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">ETA / Actual</p><p className="font-semibold mt-1">{formatDateTime(shipment.actualArrival || shipment.expectedArrival)}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Shipment Details</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">{[["Shipment ID", shipment.id],["Origin", shipment.originName],["Destination", shipment.destinationName],["Custodian org", shipment.custodianOrgId],["Created by", shipment.createdBy],["Created at", formatDateTime(shipment.createdAt)],["Expected arrival", formatDateTime(shipment.expectedArrival)],["Actual arrival", formatDateTime(shipment.actualArrival)]].map(([k,v])=><div key={k}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{v as any}</p></div>)}</div>
          <div><p className="text-sm font-medium text-slate-800 mb-2">Linked batches</p><div className="flex flex-wrap gap-2">{shipBatches.map(b=><Link key={b.id} href={`/batches/${b.id}`} className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm"><span className="font-medium text-teal-700">{b.batchNumber}</span><span className="text-slate-500"> • {b.productName}</span></Link>)}{shipBatches.length===0 && <p className="text-sm text-slate-500">No linked batches.</p>}</div></div>
          <div className="flex gap-2 flex-wrap pt-2"><Button size="sm" variant="outline" onClick={()=>mark("dispatched","dispatched")}>Mark dispatched</Button><Button size="sm" variant="outline" onClick={()=>mark("arrived","arrived")}>Mark arrived</Button><Button size="sm" variant="outline" onClick={()=>mark("received","received")}>Mark received</Button><Button size="sm" variant="outline" onClick={()=>mark("delayed","delayed")}>Mark delayed</Button></div>
          {shipment.notes && <div className="p-3 rounded-lg bg-slate-50 text-sm text-slate-700"><span className="font-medium">Notes: </span>{shipment.notes}</div>}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Custody Timeline</CardTitle></CardHeader><CardContent className="space-y-3">{custody.length ? custody.map(c=><div key={c.id} className="border-l-2 border-teal-200 pl-3 py-1"><p className="text-sm font-medium text-slate-900">{c.fromOrgName || "Origin"} → {c.toOrgName}</p><p className="text-xs text-slate-500">{c.fromFacilityName || "—"} to {c.toFacilityName || "—"}</p><p className="text-xs text-slate-500">{formatDateTime(c.transferDate)}</p><div className="mt-1"><Badge status={c.status} /></div></div>) : <p className="text-sm text-slate-500">No custody events yet. Use “Transfer custody”.</p>}</CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Temperature Snapshot (shipment)</CardTitle></CardHeader><CardContent className="p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left font-medium">Time</th><th className="px-4 py-3 text-left font-medium">Sensor</th><th className="px-4 py-3 text-left font-medium">Temp</th><th className="px-4 py-3 text-left font-medium">Humidity</th><th className="px-4 py-3 text-left font-medium">Status</th></tr></thead><tbody>{readings.map(r=><tr key={r.id} className="border-t border-slate-100"><td className="px-4 py-3">{formatDateTime(r.recordedAt)}</td><td className="px-4 py-3">{r.sensorId}</td><td className="px-4 py-3">{r.temperatureC}°C</td><td className="px-4 py-3">{r.humidityPct ?? "—"}%</td><td className="px-4 py-3"><Badge status={r.breach ? "breach" : "normal"} /></td></tr>)}{readings.length===0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No sensor readings linked to this shipment in demo data.</td></tr>}</tbody></table></CardContent></Card>
      <Modal open={open} onClose={()=>setOpen(false)} title="Transfer custody (confirmed API contract)" footer={<><Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={doTransfer}>Record transfer</Button></>}>
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">Real mode calls <code className="font-mono">POST /api/shipments/{`{id}`}/transfer</code>. Demo mode records a local custody event for workflow visibility.</div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Receiving facility</label><Select value={toFacilityId} onChange={e=>setToFacilityId(e.target.value)}><option value="">Select facility...</option>{facilities.filter(f=>f.id!==shipment.originFacilityId).map(f=><option key={f.id} value={f.id}>{f.name} ({f.orgName})</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Notes</label><Textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Handoff notes, seal ID, condition..." /></div>
        </div>
      </Modal>
    </div>
  );
}
