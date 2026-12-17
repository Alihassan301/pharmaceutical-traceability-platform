"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { formatDateTime } from "@/lib/utils";

export default function AuditDetailPage() {
  const { id } = useParams<{ id: string }>();
  const event = useDb((s) => s.audit.find((a) => a.id === id));
  if (!event) return <div><PageHeader title="Audit event not found" description="No audit event with this ID." action={<Link href="/audit"><Button variant="outline">Back</Button></Link>} /></div>;
  return (
    <div className="space-y-6">
      <PageHeader title={event.eventType || event.action || "Audit event"} description={`Audit event ${event.id}`} action={<Link href="/audit"><Button variant="outline">Back to audit ledger</Button></Link>} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Signature</p><div className="mt-2"><Badge status={event.signatureStatus} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Chain status</p><div className="mt-2"><Badge status={event.chainVerificationStatus} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Timestamp</p><p className="font-semibold mt-1">{formatDateTime(event.timestamp)}</p></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Event Details</CardTitle></CardHeader><CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        {([["Event ID",event.id],["Action",event.eventType || event.action || "—"],["Entity type",event.entityType],["Entity ID",event.entityId],["Actor",event.actorName || event.actor],["Actor role",String(event.actorRole || "").replace(/_/g," ")],["Previous hash",event.previousHash],["Current hash",event.currentHash]]).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5 break-all">{v as string}</p></div>)}
        <div className="sm:col-span-2"><p className="text-slate-500">Details</p><p className="font-medium text-slate-900 mt-0.5">{event.details || JSON.stringify(event.payload)}</p></div>
      </CardContent></Card>
      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">Hash/signature values are demo records for UI visualization. Production audit integrity must be enforced by backend append-only ledger services and cryptographic verification.</div>
    </div>
  );
}
