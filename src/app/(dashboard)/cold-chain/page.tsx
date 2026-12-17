"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from "recharts";

const MiniMap = dynamic(() => import("@/components/maps/temperature-map"), { ssr: false, loading: () => <div className="h-72 rounded-lg bg-slate-100 flex items-center justify-center text-sm text-slate-500">Loading map...</div> });

export default function ColdChainPage() {
  const readings = useDb((s) => s.readings);
  const sensors = useDb((s) => s.sensors);
  const [sensor, setSensor] = useState("all");
  const [breachOnly, setBreachOnly] = useState("all");
  const filtered = useMemo(() => readings.filter((r) => (sensor === "all" || r.sensorId === sensor) && (breachOnly === "all" || (breachOnly === "breach" ? r.breach : !r.breach))), [readings, sensor, breachOnly]);
  const chartData = [...filtered].slice(0, 40).reverse().map((r) => ({ time: new Date(r.recordedAt || r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), temp: r.temperatureC, humidity: r.humidityPct ?? r.humidityPercent ?? null, breach: r.breach ?? (r.sensorId === "SNS-004" ? r.temperatureC > -15 : r.temperatureC > 8) }));
  const latestBySensor = sensors.map((s) => readings.find((r) => r.sensorId === s.id)).filter(Boolean) as any[];
  const avg = filtered.length ? (filtered.reduce((a, r) => a + r.temperatureC, 0) / filtered.length).toFixed(2) : "—";
  const breaches = filtered.filter((r) => r.breach ?? (r.sensorId === "SNS-004" ? r.temperatureC > -15 : r.temperatureC > 8)).length;
  return (
    <div className="space-y-6">
      <PageHeader title="Cold Chain Monitoring" description="Monitor temperature and humidity readings, detect excursions, and review sensor locations." />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Sensors</p><p className="text-2xl font-bold mt-1">{sensors.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Readings (filtered)</p><p className="text-2xl font-bold mt-1">{filtered.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Average Temp</p><p className="text-2xl font-bold mt-1">{avg}°C</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Breaches</p><p className="text-2xl font-bold mt-1 text-red-600">{breaches}</p></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Temperature Trend</CardTitle></CardHeader><CardContent><div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="time" tick={{fontSize:12}} /><YAxis tick={{fontSize:12}} domain={["dataMin - 2", "dataMax + 2"]} /><Tooltip /><ReferenceLine y={2} stroke="#0f766e" strokeDasharray="4 4" label={{value:"2°C", position:"insideTopRight", fontSize:11}} /><ReferenceLine y={8} stroke="#0f766e" strokeDasharray="4 4" label={{value:"8°C", position:"insideBottomRight", fontSize:11}} /><Line type="monotone" dataKey="temp" stroke="#dc2626" strokeWidth={2} dot={{r:2}} name="Temp °C" /></LineChart></ResponsiveContainer></div><p className="text-xs text-slate-500 mt-2">Reference lines show a common 2°C–8°C range. Actual product limits come from product configuration.</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Sensor Location Snapshot</CardTitle></CardHeader><CardContent><MiniMap readings={latestBySensor} /></CardContent></Card>
      </div>
      <DataTable data={filtered} searchPlaceholder="Search sensor, shipment, location..." searchKeys={["sensorId","shipmentId","batchId","locationLabel","status"]}
        filters={<div className="flex gap-2 flex-col sm:flex-row"><Select value={sensor} onChange={e=>setSensor(e.target.value)} className="sm:w-48"><option value="all">All sensors</option>{sensors.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</Select><Select value={breachOnly} onChange={e=>setBreachOnly(e.target.value)} className="sm:w-40"><option value="all">All readings</option><option value="breach">Breaches only</option><option value="normal">Normal only</option></Select></div>}
        columns={[
          { key:"timestamp", header:"Recorded At", render:(r:any)=>formatDateTime(r.recordedAt || r.timestamp) },
          { key:"sensorId", header:"Sensor" },
          { key:"shipmentId", header:"Shipment", render:(r:any)=> r.shipmentId ? <span className="font-medium">{r.shipmentId}</span> : "—" },
          { key:"temperatureC", header:"Temp", render:(r:any)=><span className={r.breach ? "text-red-700 font-semibold" : ""}>{r.temperatureC}°C</span> },
          { key:"humidityPercent", header:"Humidity", render:(r:any)=> (r.humidityPct ?? r.humidityPercent)!=null ? `${r.humidityPct ?? r.humidityPercent}%` : "—" },
          { key:"locationLabel", header:"Location", render:(r:any)=>r.locationLabel || "—" },
          { key:"status", header:"Status", render:(r:any)=><Badge status={(r.breach ?? (r.sensorId === "SNS-004" ? r.temperatureC > -15 : r.temperatureC > 8)) ? "breach" : "normal"} /> },
        ]} />
    </div>
  );
}
