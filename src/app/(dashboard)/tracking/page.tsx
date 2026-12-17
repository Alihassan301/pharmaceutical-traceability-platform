"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Select } from "@/components/common/input";
import { Badge } from "@/components/common/badge";
import { formatDateTime } from "@/lib/utils";

const Map = dynamic(() => import("@/components/maps/tracking-map"), { ssr: false, loading: () => <div className="h-[420px] rounded-lg bg-slate-100 flex items-center justify-center text-sm text-slate-500">Loading map...</div> });

export default function TrackingPage() {
  const shipments = useDb((s) => s.shipments);
  const facilities = useDb((s) => s.facilities);
  const readings = useDb((s) => s.readings);
  const [shipmentId, setShipmentId] = useState("all");
  const selected = shipments.find((s) => s.id === shipmentId);
  const points = useMemo(() => {
    const rel = readings.filter((r) => (shipmentId === "all" || r.shipmentId === shipmentId) && typeof r.lat === "number" && typeof r.lng === "number");
    return rel.map((r) => ({ id: r.id, lat: r.lat as number, lng: r.lng as number, label: `${r.sensorId} • ${r.temperatureC}°C`, sub: `${r.locationLabel || "Reading"} • ${formatDateTime(r.recordedAt)}`, breach: r.breach, kind: "reading" as const }));
  }, [readings, shipmentId]);
  const facilityPoints = useMemo(() => {
    const ids = new Set<string>();
    if (selected) { ids.add(selected.originFacilityId); ids.add(selected.destinationFacilityId); }
    const list = shipmentId === "all" ? facilities : facilities.filter((f) => ids.has(f.id));
    return list.filter((f) => typeof f.lat === "number" && typeof f.lng === "number").map((f) => ({ id: f.id, lat: f.lat as number, lng: f.lng as number, label: f.name, sub: `${f.city}, ${f.country} (${f.type.replace(/_/g," ")})`, breach: false, kind: "facility" as const }));
  }, [facilities, selected, shipmentId]);
  return (
    <div className="space-y-6">
      <PageHeader title="Geographic Tracking" description="Visualize facility locations and shipment sensor positions on a map (demo/simulated coordinates)." />
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <Card className="xl:col-span-3"><CardHeader className="flex flex-row items-center justify-between gap-3"><CardTitle>Map View</CardTitle><Select value={shipmentId} onChange={e=>setShipmentId(e.target.value)} className="w-full sm:w-72"><option value="all">All shipments / facilities</option>{shipments.map(s=><option key={s.id} value={s.id}>{s.id} ({s.originName} → {s.destinationName})</option>)}</Select></CardHeader><CardContent><Map points={[...facilityPoints, ...points]} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Legend / Summary</CardTitle></CardHeader><CardContent className="space-y-3 text-sm">
          <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-teal-500 inline-block" /> Facility / normal point</div>
          <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-red-500 inline-block" /> Temperature breach reading</div>
          <div className="pt-2 border-t border-slate-100"><p className="text-slate-500">Mapped facilities</p><p className="font-semibold text-slate-900">{facilityPoints.length}</p></div>
          <div><p className="text-slate-500">Mapped sensor readings</p><p className="font-semibold text-slate-900">{points.length}</p></div>
          <div><p className="text-slate-500">Selected shipment</p><p className="font-semibold text-slate-900">{selected ? selected.id : "All"}</p>{selected && <p className="text-xs text-slate-500 mt-1">{selected.originName} → {selected.destinationName} • <Badge status={selected.status} /></p>}</div>
          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">Coordinates are demo/synthetic. Real deployments should use trusted GPS/telematics feeds from backend services.</p>
        </CardContent></Card>
      </div>
    </div>
  );
}
