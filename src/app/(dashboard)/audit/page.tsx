"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

function computeMockHash(input: string) {
  // Demo-only visual hash (NOT cryptographic). Real system uses backend hash-chain/signatures.
  let h = 0; for (let i=0;i<input.length;i++) h = (h*31 + input.charCodeAt(i)) >>> 0;
  return `demo-${h.toString(16).padStart(8,"0")}${input.length.toString(16)}`;
}

export default function AuditPage() {
  const audit = useDb((s) => s.audit);
  const [entity, setEntity] = useState("all");
  const [verifyState, setVerifyState] = useState<{status:"idle"|"valid"|"broken"|"signature_failed"; message:string}>({status:"idle", message:"No verification run yet."});
  const filtered = useMemo(() => audit.filter((a) => entity === "all" || a.entityType === entity), [audit, entity]);
  const verify = () => {
    // Demo verification: checks chain linkage and recomputes a mock hash for display.
    for (let i = 0; i < filtered.length; i++) {
      const e = filtered[i];
      const prev = i === 0 ? "GENESIS" : filtered[i-1].currentHash;
      if (e.previousHash !== prev) { setVerifyState({status:"broken", message:`Broken chain at ${e.id} (${e.action}). Previous hash mismatch.`}); toast.error("Chain verification failed (broken link)."); return; }
      if (e.signatureStatus === "failed") { setVerifyState({status:"signature_failed", message:`Signature verification failed at ${e.id} (${e.action}).`}); toast.error("Signature verification failed."); return; }
      // recompute demo hash to show deterministic check (not security)
      computeMockHash(`${e.id}|${e.previousHash}|${e.action}|${e.entityId}`);
    }
    setVerifyState({status:"valid", message:`Chain verified for ${filtered.length} events. Hash linkage intact; signatures marked valid (demo verification).`});
    toast.success("Audit chain verified (demo).");
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Audit Ledger" description="Append-only audit trail with hash-chain verification UI (demo visualization)." action={<Button onClick={verify}>Verify chain</Button>} />
      <div className={`p-3 rounded-lg border text-sm ${verifyState.status==="valid"?"bg-emerald-50 border-emerald-200 text-emerald-800":verifyState.status==="broken"||verifyState.status==="signature_failed"?"bg-red-50 border-red-200 text-red-800":"bg-slate-50 border-slate-200 text-slate-700"}`}>
        <span className="font-medium">Verification status: </span>{verifyState.message}
        <span className="block text-xs mt-1 opacity-80">Demo only. Real cryptographic hash/signature verification is performed by backend services.</span>
      </div>
      <DataTable data={filtered} searchPlaceholder="Search action, entity, actor, hash..." searchKeys={["id","action","entityType","entityId","actorName","actorRole","details","currentHash","previousHash"]}
        filters={<Select value={entity} onChange={e=>setEntity(e.target.value)} className="sm:w-44"><option value="all">All entity types</option>{["batch","shipment","custody","recall","quarantine","excursion","product","serial","user","aggregation"].map(t=><option key={t} value={t}>{t}</option>)}</Select>}
        columns={[
          { key:"timestamp", header:"Timestamp", render:(r:any)=>formatDateTime(r.timestamp) },
          { key:"action", header:"Action", render:(r:any)=><Link href={`/audit/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.action}</Link> },
          { key:"entityType", header:"Entity", render:(r:any)=><span className="capitalize">{r.entityType}</span> },
          { key:"entityId", header:"Entity ID", render:(r:any)=><span className="font-mono text-xs">{r.entityId}</span> },
          { key:"actorName", header:"Actor", render:(r:any)=><div><div>{r.actorName}</div><div className="text-xs text-slate-500">{String(r.actorRole).replace(/_/g," ")}</div></div> },
          { key:"signatureStatus", header:"Signature", render:(r:any)=><Badge status={r.signatureStatus} /> },
          { key:"chainVerificationStatus", header:"Chain", render:(r:any)=><Badge status={r.chainVerificationStatus} /> },
        ]} />
    </div>
  );
}
