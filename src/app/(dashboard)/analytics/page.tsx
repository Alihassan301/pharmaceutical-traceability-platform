"use client";
import { useMemo } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { formatNumber } from "@/lib/utils";

const COLORS = ["#0f766e","#0ea5a4","#f59e0b","#ef4444","#6366f1","#64748b"];

export default function AnalyticsPage() {
  const products = useDb((s) => s.products);
  const batches = useDb((s) => s.batches);
  const serials = useDb((s) => s.serials);
  const shipments = useDb((s) => s.shipments);
  const recalls = useDb((s) => s.recalls);
  const excursions = useDb((s) => s.excursions);
  const custody = useDb((s) => s.custody);

  const batchStatus = useMemo(() => {
    const map: Record<string, number> = {};
    batches.forEach((b) => { map[b.status] = (map[b.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name: name.replace(/_/g," "), value }));
  }, [batches]);
  const shipmentStatus = useMemo(() => {
    const map: Record<string, number> = {}; shipments.forEach((s) => { map[s.status] = (map[s.status] || 0) + 1; }); return Object.entries(map).map(([name, value]) => ({ name: name.replace(/_/g," "), value }));
  }, [shipments]);
  const monthly = useMemo(() => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun"]; // demo synthetic trend
    return months.map((m, i) => ({ month: m, shipments: Math.max(1, Math.round(shipments.length * (0.5 + i*0.1))), excursions: Math.max(0, Math.round(excursions.length * (0.3 + (i%3)*0.25))) }));
  }, [shipments.length, excursions.length]);
  const kpis = [
    { label: "Products", value: products.length },
    { label: "Batches", value: batches.length },
    { label: "Serialized Packs", value: serials.length },
    { label: "Shipments", value: shipments.length },
    { label: "Custody Events", value: custody.length },
    { label: "Active Recalls", value: recalls.filter(r=>r.status==="active").length },
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics & Reports" description="Operational overview of traceability, shipments, recalls, and cold-chain performance (demo data)." />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map(k => <Card key={k.label}><CardContent className="p-4"><p className="text-sm text-slate-500">{k.label}</p><p className="text-2xl font-bold mt-1 text-slate-900">{formatNumber(k.value)}</p></CardContent></Card>)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Batch Status Distribution</CardTitle></CardHeader><CardContent><div className="h-72"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={batchStatus} dataKey="value" nameKey="name" outerRadius={100} label>{batchStatus.map((_,i)=><Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></CardContent></Card>
        <Card><CardHeader><CardTitle>Shipment Status</CardTitle></CardHeader><CardContent><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={shipmentStatus}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#0f766e" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Trend (Demo): Shipments vs Excursions</CardTitle></CardHeader><CardContent><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={monthly}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="shipments" stroke="#0f766e" strokeWidth={2} /><Line type="monotone" dataKey="excursions" stroke="#ef4444" strokeWidth={2} /></LineChart></ResponsiveContainer></div><p className="text-xs text-slate-500 mt-2">Trend chart uses synthetic aggregation for demo visualization; real reporting should come from backend analytics endpoints.</p></CardContent></Card>
    </div>
  );
}
