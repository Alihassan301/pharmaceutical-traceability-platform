"use client";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Input, Select, Textarea } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { Badge } from "@/components/common/badge";
import { isMockMode } from "@/lib/api/mode";
import { verificationApi } from "@/lib/api/services";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

type Result = { status: "authentic"|"suspicious"|"recalled"|"invalid"|"unknown"; message: string; serialId?: string; batchNumber?: string; productName?: string; manufacturer?: string; expiryDate?: string; custodyStatus?: string; recallStatus?: string; verificationSource: "mock"|"api"; raw?: any };

export default function VerificationPage() {
  const serials = useDb((s) => s.serials);
  const batches = useDb((s) => s.batches);
  const products = useDb((s) => s.products);
  const recalls = useDb((s) => s.recalls);
  const custody = useDb((s) => s.custody);
  const addAudit = useDb((s) => s.addAudit);
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState({ serialId: "", batchNumber: "", productId: "", location: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const runMockVerification = (): Result => {
    const serial = serials.find((s) => s.id.toLowerCase() === form.serialId.trim().toLowerCase());
    if (!form.serialId.trim()) return { status: "invalid", message: "Serial number is required.", verificationSource: "mock" };
    if (!serial) {
      addAudit({ action:"VERIFICATION_FAILED", entityType:"serial", entityId: form.serialId, actorName:user?.name||"Pharmacist", actorRole:user?.role||"pharmacy", details:`Verification attempt for unknown serial ${form.serialId}.` });
      return { status: "invalid", message: "Serial not found in known records. Treat as suspicious and escalate per SOP.", serialId: form.serialId, verificationSource: "mock" };
    }
    const batch = batches.find((b) => b.id === serial.batchId);
    const product = products.find((p) => p.id === serial.productId);
    const recall = recalls.find((r) => (r.batchIds.includes(serial.batchId) || r.productId === serial.productId) && r.status === "active");
    const custodyEvent = custody.find((c) => c.entityId === serial.id || c.entityId === serial.batchId);
    if (recall) {
      addAudit({ action:"VERIFICATION_RECALLED", entityType:"serial", entityId: serial.id, actorName:user?.name||"Pharmacist", actorRole:user?.role||"pharmacy", details:`Serial ${serial.id} verified but is under active recall ${recall.reference}.` });
      return { status:"recalled", message:`This pack is part of active recall ${recall.reference}. Do not dispense. Quarantine and follow recall instructions.`, serialId: serial.id, batchNumber: serial.batchNumber, productName: serial.productName, manufacturer: product?.manufacturer, expiryDate: batch?.expiryDate, custodyStatus: custodyEvent?.status || "unknown", recallStatus: recall.status, verificationSource:"mock" };
    }
    if (["quarantined","decommissioned"].includes(serial.status)) {
      addAudit({ action:"VERIFICATION_SUSPICIOUS", entityType:"serial", entityId: serial.id, actorName:user?.name||"Pharmacist", actorRole:user?.role||"pharmacy", details:`Serial ${serial.id} flagged during verification (status ${serial.status}).` });
      return { status:"suspicious", message:`Serial is ${serial.status}. Do not dispense. Escalate to QA/regulatory.`, serialId: serial.id, batchNumber: serial.batchNumber, productName: serial.productName, manufacturer: product?.manufacturer, expiryDate: batch?.expiryDate, custodyStatus: custodyEvent?.status || "unknown", recallStatus: "none", verificationSource:"mock" };
    }
    addAudit({ action:"VERIFICATION_AUTHENTIC", entityType:"serial", entityId: serial.id, actorName:user?.name||"Pharmacist", actorRole:user?.role||"pharmacy", details:`Serial ${serial.id} verified as authentic in demo mode.` });
    return { status:"authentic", message:"Serial matches known demo records. No active recall found. Confirm physical packaging and dispensing SOPs before dispensing.", serialId: serial.id, batchNumber: serial.batchNumber, productName: serial.productName, manufacturer: product?.manufacturer, expiryDate: batch?.expiryDate, custodyStatus: custodyEvent?.status || "no_transfer_recorded", recallStatus: "none", verificationSource:"mock" };
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setResult(null);
    try {
      if (!isMockMode()) {
        const res = await verificationApi.verify({ serialId: form.serialId.trim(), batchNumber: form.batchNumber || undefined, productId: form.productId || undefined, location: form.location || undefined, notes: form.notes || undefined }); // POST /api/verify
        const data = (res as any)?.data ?? res;
        setResult({ status: (data?.status || data?.result || "unknown").toLowerCase(), message: data?.message || "Verification response received from API.", serialId: data?.serialId || form.serialId, batchNumber: data?.batchNumber, productName: data?.productName, manufacturer: data?.manufacturer, expiryDate: data?.expiryDate, custodyStatus: data?.custodyStatus, recallStatus: data?.recallStatus, verificationSource: "api", raw: data });
        toast.success("Verification completed via API.");
      } else {
        const r = runMockVerification();
        setResult(r);
        toast.success("Verification completed (demo).");
      }
    } catch (err: any) { toast.error(err?.message || "Verification failed."); setResult({ status:"unknown", message: err?.message || "Verification request failed.", verificationSource: isMockMode() ? "mock" : "api" }); }
    finally { setLoading(false); }
  };

  const statusColor: any = { authentic:"bg-emerald-50 border-emerald-200 text-emerald-800", suspicious:"bg-amber-50 border-amber-200 text-amber-800", recalled:"bg-red-50 border-red-200 text-red-800", invalid:"bg-red-50 border-red-200 text-red-800", unknown:"bg-slate-50 border-slate-200 text-slate-800" };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader title="Pharmacy Verification" description="Verify a medicine pack before dispensing. Uses POST /api/verify in API mode; demo mode uses local mock records." />
      <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">Safety notice: this UI is for workflow support. Real authenticity/recall decisions must be confirmed by backend verification services and pharmacy SOPs. Never dispense based on an unconfirmed result.</div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Verify Pack</CardTitle></CardHeader><CardContent>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Serial number" required><Input value={form.serialId} onChange={e=>setForm({...form,serialId:e.target.value})} placeholder="Scan or enter serial (e.g. SN-NV-000001-A1B)" /></Field>
            <Field label="Batch number (optional)"><Input value={form.batchNumber} onChange={e=>setForm({...form,batchNumber:e.target.value})} placeholder="NV-2026-001" /></Field>
            <Field label="Product (optional)"><Select value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}><option value="">Select product...</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
            <Field label="Verification location"><Input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Pharmacy / counter / facility" /></Field>
            <Field label="Notes"><Textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={3} placeholder="Packaging condition, patient context, etc." /></Field>
            <div className="flex gap-2"><Button type="submit" disabled={loading}>{loading?"Verifying...":"Verify pack"}</Button><Button type="button" variant="outline" onClick={()=>{setForm({serialId:"",batchNumber:"",productId:"",location:"",notes:""}); setResult(null);}}>Clear</Button></div>
          </form>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Verification Result</CardTitle></CardHeader><CardContent>
          {!result ? <div className="py-12 text-center text-slate-500"><p className="font-medium">No verification performed yet.</p><p className="text-sm mt-1">Enter a serial number and submit to see the result.</p></div> : (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg border ${statusColor[result.status] || statusColor.unknown}`}>
                <div className="flex items-center justify-between gap-3"><p className="font-semibold capitalize text-lg">{result.status}</p><Badge status={result.status === "authentic" ? "verified" : result.status === "recalled" ? "recalled" : result.status === "suspicious" ? "warning" : "error"} /></div>
                <p className="text-sm mt-2">{result.message}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {([["Serial", result.serialId],["Batch", result.batchNumber],["Product", result.productName],["Manufacturer", result.manufacturer],["Expiry", result.expiryDate ? formatDateTime(result.expiryDate) : undefined],["Custody status", result.custodyStatus],["Recall status", result.recallStatus],["Source", result.verificationSource === "api" ? "Backend API (POST /api/verify)" : "Local demo data"]]).filter(([,v])=>v).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5 break-words">{v as string}</p></div>)}
              </div>
            </div>
          )}
        </CardContent></Card>
      </div>
    </div>
  );
}
