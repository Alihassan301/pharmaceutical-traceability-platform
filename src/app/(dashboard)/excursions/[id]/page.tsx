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
import { Textarea, Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function ExcursionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const excursion = useDb((s) => s.excursions.find((e) => e.id === id));
  const readings = useDb((s) => s.readings.filter((r) => r.shipmentId === excursion?.shipmentId).slice(0, 12));
  const update = useDb((s) => s.addExcursionNote);
  const addQuarantine = useDb((s) => s.addQuarantine);
  const addAudit = useDb((s) => s.addAudit);
  const user = useAuthStore((s) => s.user);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"investigating"|"resolved"|"closed">("investigating");
  if (!excursion) return <div><PageHeader title="Excursion not found" description="No excursion with this ID." action={<Link href="/excursions"><Button variant="outline">Back</Button></Link>} /></div>;
  const save = () => { if (!note.trim()) return toast.error("Add an investigation note."); update(excursion.id, note, status); addAudit({ action:"EXCURSION_UPDATED", entityType:"excursion", entityId: excursion.id, actorName: user?.name || "Demo User", actorRole: user?.role || "qa_officer", details:`Excursion ${excursion.id} updated to ${status}.` }); toast.success("Investigation updated."); };
  const quarantine = () => { const bid = excursion.batchIds[0] || ""; addQuarantine({ batchId: bid, batchNumber: excursion.batchNumber || bid, productName: excursion.productName || excursion.productNames.join(", "), serialIds: [], reason: `Temperature excursion ${excursion.id}: ${excursion.reason || excursion.timeWeightedEvaluation}`, initiatedBy: user?.name || "Demo User", notes: note || excursion.investigationNotes }); addAudit({ action:"QUARANTINE_INITIATED", entityType:"batch", entityId: bid, actorName: user?.name || "Demo User", actorRole: user?.role || "qa_officer", details:`Quarantine initiated from excursion ${excursion.id} for batch ${excursion.batchNumber || bid}.` }); toast.success("Quarantine record created (demo)."); };
  return (
    <div className="space-y-6">
      <PageHeader title={excursion.id} description={`Excursion for ${excursion.productName} (${excursion.batchNumber})`} action={<Link href="/excursions"><Button variant="outline">Back</Button></Link>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Severity</p><div className="mt-2"><Badge status={excursion.severity} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={excursion.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Peak Temperature</p><p className="text-2xl font-bold mt-1 text-red-600">{excursion.maxTempC}°C</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Duration</p><p className="text-2xl font-bold mt-1">{excursion.durationMinutes} min</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Excursion Details</CardTitle></CardHeader><CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {([["Detected", formatDateTime(excursion.detectedAt)],["Shipment", excursion.shipmentId || "—"],["Batch", excursion.batchNumber],["Product", excursion.productName],["Allowed range", `${excursion.minAllowedC}°C to ${excursion.maxAllowedC}°C`],["Min observed", `${excursion.minTempC ?? "—"}°C`],["Max observed", `${excursion.maxTempC}°C`],["Recommended action", excursion.recommendedAction],["Resolved at", formatDateTime(excursion.resolvedAt)],["Resolved by", excursion.resolvedBy || "—"]]).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{v as string}</p></div>)}
          <div className="sm:col-span-2"><p className="text-slate-500">Reason</p><p className="font-medium text-slate-900 mt-0.5">{excursion.reason}</p></div>
          <div className="sm:col-span-2"><p className="text-slate-500">Investigation notes</p><p className="font-medium text-slate-900 mt-0.5 whitespace-pre-wrap">{excursion.investigationNotes || "No notes yet."}</p></div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Investigation Action</CardTitle></CardHeader><CardContent className="space-y-3">
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Status</label><Select value={status} onChange={e=>setStatus(e.target.value as any)}><option value="investigating">Investigating</option><option value="resolved">Resolved</option><option value="closed">Closed</option></Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Investigation note</label><Textarea value={note} onChange={e=>setNote(e.target.value)} rows={5} placeholder="Document investigation findings, disposition, QA decision..." /></div>
          <Button className="w-full" onClick={save}>Save investigation update</Button>
          <Button className="w-full" variant="danger" onClick={quarantine}>Initiate quarantine (demo)</Button>
          <p className="text-xs text-slate-500">Quarantine is a QA-controlled workflow in production; demo records local state only.</p>
        </CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Related Temperature Readings</CardTitle></CardHeader><CardContent className="p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left font-medium">Time</th><th className="px-4 py-3 text-left font-medium">Sensor</th><th className="px-4 py-3 text-left font-medium">Temp</th><th className="px-4 py-3 text-left font-medium">Status</th></tr></thead><tbody>{readings.map(r=><tr key={r.id} className="border-t border-slate-100"><td className="px-4 py-3">{formatDateTime(r.recordedAt)}</td><td className="px-4 py-3">{r.sensorId}</td><td className="px-4 py-3">{r.temperatureC}°C</td><td className="px-4 py-3"><Badge status={r.breach?"breach":"normal"} /></td></tr>)}{readings.length===0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No readings linked to the shipment for this excursion.</td></tr>}</tbody></table></CardContent></Card>
    </div>
  );
}
