"use client";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Point = { id: string; lat: number; lng: number; label: string; sub?: string; breach?: boolean; kind: "facility" | "reading" };

export default function TrackingMap({ points }: { points: Point[] }) {
  const center: [number, number] = points.length ? [points[0].lat, points[0].lng] : [30.5, 72.5];
  return (
    <div className="h-[420px] rounded-lg overflow-hidden border border-slate-200">
      <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {points.map((p) => (
          <CircleMarker key={`${p.kind}-${p.id}`} center={[p.lat, p.lng]} radius={p.kind === "facility" ? 9 : 7}
            pathOptions={{ color: p.breach ? "#dc2626" : p.kind === "facility" ? "#0f766e" : "#2563eb", fillColor: p.breach ? "#ef4444" : p.kind === "facility" ? "#14b8a6" : "#60a5fa", fillOpacity: 0.85 }}>
            <Popup><div className="text-xs"><div className="font-semibold">{p.label}</div>{p.sub && <div>{p.sub}</div>}<div className="capitalize">{p.kind}</div></div></Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
