"use client";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function TemperatureMap({ readings }: { readings: any[] }) {
  const points = readings.filter((r) => typeof r.lat === "number" && typeof r.lng === "number");
  const center: [number, number] = points.length ? [points[0].lat, points[0].lng] : [31.5, 74.3];
  return (
    <div className="h-72 rounded-lg overflow-hidden border border-slate-200">
      <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {points.map((r) => (
          <CircleMarker key={r.id} center={[r.lat, r.lng]} radius={8} pathOptions={{ color: r.breach ? "#dc2626" : "#0f766e", fillColor: r.breach ? "#ef4444" : "#14b8a6", fillOpacity: 0.8 }}>
            <Popup>
              <div className="text-xs">
                <div className="font-semibold">{r.sensorId}</div>
                <div>{r.temperatureC}°C {(r.humidityPct ?? r.humidityPercent) != null ? `• ${r.humidityPct ?? r.humidityPercent}%` : ""}</div>
                <div>{r.locationLabel || ""}</div>
                <div>{(r.recordedAt || r.timestamp) ? new Date(r.recordedAt || r.timestamp).toLocaleString() : "—"}</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
