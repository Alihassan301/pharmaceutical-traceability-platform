"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select, Input } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { isMockMode } from "@/lib/api/mode";
import { recallApi } from "@/lib/api/services";
import { toast } from "sonner";

export default function RecallDetailPage() {
  const { id } = useParams<{ id: string }>();
  const recall = useDb((s) => s.recalls.find((r) => r.id === id));
  const affectedAll = useDb((s) => s.recallAffected.filter((a) => a.recallId === id));
  const [ack, setAck] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [apiRows, setApiRows] = useState<any[] | null>(null);
  const pageSize = 10;
  const filtered = useMemo(() => {
    const src = apiRows ?? affectedAll;
    return src.filter((a: any) => (ack === "all" || a.acknowledgmentStatus === ack) && (!q || [a.serialId,a.batchNumber,a.productName,a.facilityName,a.location].join(" ").toLowerCase().includes(q.toLowerCase())));
  }, [affectedAll, apiRows, ack, q]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page-1)*pageSize, page*pageSize);
  const loadFromApi = async () => {
    setLoading(true);
    try {
      const res = await recallApi.affected(id, { page, limit: pageSize, acknowledgmentStatus: ack === "all" ? undefined : ack }); // GET /api/recalls/{id}/affected
      const items = (res as any)?.data ?? (res as any)?.items ?? (Array.isArray(res) ? res : []);
      setApiRows(items);
      toast.success("Affected packages loaded from API.");
    } catch (e: any) { toast.error(e?.message || "Failed to load affected packages from API."); }
    finally { setLoading(false); }
  };
  if (!recall) return <div><PageHeader title="Recall not found" description="No recall with this ID." action={<Link href="/recalls"><Button variant="outline">Back</Button></Link>} /></div>;
  return (
    <div className="space-y-6">
      <PageHeader title={recall.reference} description={recall.productName} action={<div className="flex gap-2"><Button variant="outline" onClick={loadFromApi} disabled={loading || isMockMode()}>{loading?"Loading...":"Load affected via API"}</Button><Link href="/recalls"><Button variant="outline">Back</Button></Link></div>} />
      {isMockMode() && <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">Demo mode: affected list shown from local mock data. “Load affected via API” uses confirmed contract <code className="font-mono">GET /api/recalls/{'{id}'}/affected</code> when API mode is enabled.</div>}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={recall.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Severity</p><div className="mt-2"><Badge status={recall.severity} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Acknowledgment</p><p className="text-2xl font-bold mt-1">{recall.acknowledgmentProgressPercent}%</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Affected / Facilities</p><p className="text-2xl font-bold mt-1">{recall.affectedPackCount} / {recall.affectedFacilityCount}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Recall Scope & Details</CardTitle></CardHeader><CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {([["Reference", recall.reference],["Product", recall.productName],["Scope type", (recall.scopeType || "batch").replace(/_/g," ")],["Initiated by", recall.initiatedBy],["Initiated at", formatDateTime(recall.initiatedAt)],["Closed at", formatDateTime(recall.closedAt)],["Batch IDs", recall.batchIds.join(", ") || "—"],["Facility IDs", (recall.facilityIds || []).join(", ") || "—"]]).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5 break-words">{v as string}</p></div>)}
          <div className="sm:col-span-2"><p className="text-slate-500">Reason</p><p className="font-medium text-slate-900 mt-0.5">{recall.reason}</p></div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Workflow Notes</CardTitle></CardHeader><CardContent className="space-y-3 text-sm text-slate-700">
          <p><span className="font-medium">Distribution impact:</span> affected facilities and packages are listed below. In production this is computed by backend traceability services.</p>
          <p><span className="font-medium">Acknowledgments:</span> downstream entities must acknowledge recall notifications. Status is tracked per affected record.</p>
          <p><span className="font-medium">Custody/verification:</span> recalled serials should be blocked/quarantined and verification should surface recall status.</p>
        </CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Affected Packages / Entities</CardTitle></CardHeader><CardContent>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <Input placeholder="Filter by serial, batch, facility..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} />
          <Select value={ack} onChange={e=>{setAck(e.target.value); setPage(1);}} className="sm:w-48"><option value="all">All acknowledgment states</option><option value="pending">Pending</option><option value="acknowledged">Acknowledged</option><option value="rejected">Rejected</option></Select>
        </div>
        <div className="overflow-x-auto border border-slate-200 rounded-lg"><table className="w-full text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 text-left font-medium">Serial</th><th className="px-4 py-3 text-left font-medium">Batch</th><th className="px-4 py-3 text-left font-medium">Facility</th><th className="px-4 py-3 text-left font-medium">Location</th><th className="px-4 py-3 text-left font-medium">Notified</th><th className="px-4 py-3 text-left font-medium">Ack</th></tr></thead><tbody>
          {rows.map((r:any)=>(<tr key={r.id} className="border-t border-slate-100"><td className="px-4 py-3"><Link href={`/serialization/${encodeURIComponent(r.serialId)}`} className="text-teal-700 hover:underline font-medium">{r.serialId}</Link></td><td className="px-4 py-3">{r.batchNumber}</td><td className="px-4 py-3">{r.facilityName}</td><td className="px-4 py-3">{r.location}</td><td className="px-4 py-3">{formatDateTime(r.notifiedAt)}</td><td className="px-4 py-3"><Badge status={r.acknowledgmentStatus} /></td></tr>))}
          {rows.length===0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No affected records match the filter.</td></tr>}
        </tbody></table></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 gap-3 text-sm">
          <span className="text-slate-500 whitespace-nowrap">Showing {(page-1)*pageSize + (rows.length?1:0)}-{(page-1)*pageSize + rows.length} of {filtered.length}</span>
          <div className="flex items-center gap-2 shrink-0"><Button size="sm" variant="outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><span className="px-2 py-1 text-slate-600 whitespace-nowrap">Page {page} / {totalPages}</span><Button size="sm" variant="outline" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</Button></div>
        </div>
      </CardContent></Card>
    </div>
  );
}
