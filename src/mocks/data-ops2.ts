import type { CustodyEvent, Sensor, SensorReading, Excursion, QuarantineRecord, Recall, RecallAffectedPack, AuditEvent, Notification, CounterfeitAlert, DashboardStats } from "@/types";

export const custodyEvents: CustodyEvent[] = [
  { id: "ce-001", shipmentId: "SHP-1002", entityType: "shipment", entityId: "SHP-1002", fromOrgId: "org-mfg-1", fromOrgName: "NovaPharm Manufacturing", toOrgId: "org-log-1", toOrgName: "ColdRoute Logistics", fromFacilityId: "fac-1", fromFacilityName: "NovaPharm Plant Lahore", toFacilityId: "fac-4", toFacilityName: "ColdRoute Logistics Hub Multan", transferDate: "2026-12-15T07:30:00Z", status: "completed", authorizedBy: "Amina Khan", authorizedByRole: "manufacturer", signatureStatus: "signed", notes: "Dispatched to logistics hub for onward delivery." },
  { id: "ce-002", shipmentId: "SHP-1002", entityType: "shipment", entityId: "SHP-1002", fromOrgId: "org-log-1", fromOrgName: "ColdRoute Logistics", toOrgId: "org-dist-1", toOrgName: "MediLog Distribution", fromFacilityId: "fac-4", fromFacilityName: "ColdRoute Logistics Hub Multan", toFacilityId: "fac-3", toFacilityName: "MediLog Distribution Hub Islamabad", transferDate: "2026-12-16T16:00:00Z", status: "pending", authorizedBy: "Usman Raza", authorizedByRole: "logistics_operator", signatureStatus: "pending", notes: "Awaiting receipt confirmation at destination." },
  { id: "ce-003", shipmentId: "SHP-1001", entityType: "shipment", entityId: "SHP-1001", fromOrgId: "org-mfg-1", fromOrgName: "NovaPharm Manufacturing", toOrgId: "org-dist-1", toOrgName: "MediLog Distribution", fromFacilityId: "fac-1", fromFacilityName: "NovaPharm Plant Lahore", toFacilityId: "fac-2", toFacilityName: "MediLog Central Warehouse Karachi", transferDate: "2026-12-10T08:00:00Z", status: "completed", authorizedBy: "Amina Khan", authorizedByRole: "manufacturer", signatureStatus: "signed" },
  { id: "ce-004", shipmentId: "SHP-1001", entityType: "shipment", entityId: "SHP-1001", fromOrgId: "org-log-1", fromOrgName: "ColdRoute Logistics", toOrgId: "org-dist-1", toOrgName: "MediLog Distribution", fromFacilityId: "fac-4", fromFacilityName: "ColdRoute Logistics Hub Multan", toFacilityId: "fac-2", toFacilityName: "MediLog Central Warehouse Karachi", transferDate: "2026-12-11T17:30:00Z", status: "accepted", authorizedBy: "Bilal Ahmed", authorizedByRole: "distributor", signatureStatus: "signed" },
  { id: "ce-005", entityType: "serial", entityId: "SN-AMX-000201", fromOrgId: "org-dist-1", fromOrgName: "MediLog Distribution", toOrgId: "org-pharm-1", toOrgName: "CarePlus Pharmacy Group", fromFacilityId: "fac-3", fromFacilityName: "MediLog Distribution Hub Islamabad", toFacilityId: "fac-5", toFacilityName: "CarePlus Pharmacy Islamabad", transferDate: "2026-12-09T10:00:00Z", status: "completed", authorizedBy: "Nadia Hussain", authorizedByRole: "distributor", signatureStatus: "signed" },
];

export const sensors: Sensor[] = [
  { id: "SNS-001", name: "Reefer Sensor A1", shipmentId: "SHP-1002", facilityId: "fac-4", facilityName: "ColdRoute Logistics Hub Multan", status: "warning", lastReadingAt: "2026-12-16T09:10:00Z", lastTemperatureC: 7.8, batteryPercent: 82 },
  { id: "SNS-002", name: "Reefer Sensor A2", shipmentId: "SHP-1002", facilityId: "fac-4", facilityName: "ColdRoute Logistics Hub Multan", status: "online", lastReadingAt: "2026-12-16T09:10:00Z", lastTemperatureC: 5.1, batteryPercent: 91 },
  { id: "SNS-003", name: "Warehouse Cold Room Sensor", shipmentId: undefined, facilityId: "fac-2", facilityName: "MediLog Central Warehouse Karachi", status: "online", lastReadingAt: "2026-12-16T09:12:00Z", lastTemperatureC: 4.2, batteryPercent: 100 },
  { id: "SNS-004", name: "Vaccine Freezer Sensor", shipmentId: "SHP-1004", facilityId: "fac-1", facilityName: "NovaPharm Plant Lahore", status: "critical", lastReadingAt: "2026-12-16T09:05:00Z", lastTemperatureC: -9.5, batteryPercent: 76 },
  { id: "SNS-005", name: "Pharmacy Fridge Sensor", facilityId: "fac-5", facilityName: "CarePlus Pharmacy Islamabad", status: "offline", lastReadingAt: "2026-12-15T18:00:00Z", lastTemperatureC: 6.0, batteryPercent: 12 },
];

const baseTime = new Date("2026-12-16T06:00:00Z").getTime();
export const sensorReadings: SensorReading[] = Array.from({ length: 24 }).map((_, i) => {
  const t = new Date(baseTime + i * 10 * 60 * 1000).toISOString();
  const temp = i >= 8 && i <= 14 ? 7.5 + (i - 8) * 0.4 : 4.5 + (i % 3) * 0.3;
  return { id: `sr-a1-${i}`, sensorId: "SNS-001", shipmentId: "SHP-1002", timestamp: t, temperatureC: Number(temp.toFixed(2)), humidityPercent: 45 + (i % 5) };
}).concat(Array.from({ length: 24 }).map((_, i) => {
  const t = new Date(baseTime + i * 10 * 60 * 1000).toISOString();
  return { id: `sr-a4-${i}`, sensorId: "SNS-004", shipmentId: "SHP-1004", timestamp: t, temperatureC: Number((-18 + (i > 10 && i < 16 ? i - 8 : 0.5)).toFixed(2)), humidityPercent: 35 + (i % 4) };
}));

export const excursions: Excursion[] = [
  { id: "EXC-001", sensorId: "SNS-001", shipmentId: "SHP-1002", batchIds: ["bat-002"], productNames: ["Insulin Glargine Injection"], startTime: "2026-12-16T07:20:00Z", endTime: "2026-12-16T08:30:00Z", minTempC: 7.5, maxTempC: 9.9, allowedMinC: 2, allowedMaxC: 8, durationMinutes: 70, timeWeightedEvaluation: "Exceeded max threshold for 70 min; time-weighted mean 8.9°C above 8°C limit. Backend evaluation: excursion confirmed (medium).", affectedProductCount: 2000, severity: "medium", status: "investigating", investigationNotes: "Truck door opened during checkpoint; QA reviewing product impact." },
  { id: "EXC-002", sensorId: "SNS-004", shipmentId: "SHP-1004", batchIds: ["bat-004"], productNames: ["COVID-19 mRNA Vaccine"], startTime: "2026-12-16T07:50:00Z", minTempC: -14.2, maxTempC: -9.1, allowedMinC: -25, allowedMaxC: -15, durationMinutes: 95, timeWeightedEvaluation: "Critical warm excursion: above -15°C for 95 min (ongoing). Backend evaluation: critical excursion confirmed; quarantine recommended.", affectedProductCount: 1500, severity: "critical", status: "open" },
  { id: "EXC-003", sensorId: "SNS-003", shipmentId: "SHP-1001", batchIds: ["bat-001"], productNames: ["Amoxicillin 500mg Capsules"], startTime: "2026-12-05T02:00:00Z", endTime: "2026-12-05T02:20:00Z", minTempC: 24.8, maxTempC: 26.2, allowedMinC: 15, allowedMaxC: 25, durationMinutes: 20, timeWeightedEvaluation: "Brief minor deviation; time-weighted exposure within tolerance. Backend evaluation: low severity, no quarantine required.", affectedProductCount: 5000, severity: "low", status: "resolved", investigationNotes: "Temporary HVAC fluctuation. No product impact.", resolvedBy: "Dr. Hina Saeed", resolvedAt: "2026-12-05T10:00:00Z" },
];

export const quarantineRecords: QuarantineRecord[] = [
  { id: "QR-001", batchId: "bat-004", batchNumber: "VAC-2026-06-004", productName: "COVID-19 mRNA Vaccine", serialIds: ["SN-VAC-000010","SN-VAC-000011"], shipmentId: "SHP-1004", reason: "Critical cold-chain excursion exceeding -15°C limit during transit.", relatedExcursionId: "EXC-002", initiatedBy: "Dr. Hina Saeed", initiatedAt: "2026-12-16T08:45:00Z", status: "active" },
  { id: "QR-002", batchId: "bat-002", batchNumber: "INS-2026-05-002", productName: "Insulin Glargine Injection", serialIds: ["SN-INS-000103"], shipmentId: "SHP-1002", reason: "Temperature excursion under investigation; precautionary hold for affected case.", relatedExcursionId: "EXC-001", initiatedBy: "Dr. Hina Saeed", initiatedAt: "2026-12-16T08:50:00Z", status: "pending_release", releaseRequestedBy: "Bilal Ahmed", releaseRequestedAt: "2026-12-16T09:00:00Z" },
];

export const recalls: Recall[] = [
  { id: "RCL-001", reference: "RCL-2026-NP-001", productId: "prd-004", productName: "COVID-19 mRNA Vaccine", batchIds: ["bat-004"], batchNumbers: ["VAC-2026-06-004"], reason: "Cold-chain breach may compromise vaccine potency.", severity: "class_i", description: "Immediate recall of all packs from VAC-2026-06-004 due to confirmed critical temperature excursion during dispatch.", initiatedAt: "2026-12-16T09:00:00Z", initiatedBy: "Dr. Hina Saeed", status: "active", affectedPackCount: 1500, affectedFacilityCount: 3, acknowledgmentProgressPercent: 33 },
  { id: "RCL-002", reference: "RCL-2026-NP-002", productId: "prd-001", productName: "Amoxicillin 500mg Capsules", batchIds: ["bat-006"], batchNumbers: ["AMX-2025-01-006"], reason: "Expired batch detected in downstream distribution.", severity: "class_ii", description: "Recall of remaining expired units from AMX-2025-01-006.", initiatedAt: "2026-12-01T10:00:00Z", initiatedBy: "Amina Khan", status: "in_progress", affectedPackCount: 120, affectedFacilityCount: 2, acknowledgmentProgressPercent: 75 },
];

export const recallAffected: RecallAffectedPack[] = [
  { serialId: "SN-VAC-000010", batchId: "bat-004", batchNumber: "VAC-2026-06-004", productName: "COVID-19 mRNA Vaccine", currentFacilityId: "fac-2", currentFacilityName: "MediLog Central Warehouse Karachi", currentFacilityType: "warehouse", status: "quarantined", custodyStatus: "Held at warehouse" },
  { serialId: "SN-VAC-000011", batchId: "bat-004", batchNumber: "VAC-2026-06-004", productName: "COVID-19 mRNA Vaccine", currentFacilityId: "fac-3", currentFacilityName: "MediLog Distribution Hub Islamabad", currentFacilityType: "distributor", status: "recalled", custodyStatus: "Acknowledged by distributor" },
  { serialId: "SN-VAC-000012", batchId: "bat-004", batchNumber: "VAC-2026-06-004", productName: "COVID-19 mRNA Vaccine", currentFacilityId: "fac-5", currentFacilityName: "CarePlus Pharmacy Islamabad", currentFacilityType: "pharmacy", status: "recalled", custodyStatus: "Notification sent" },
  { serialId: "SN-AMX-010050", batchId: "bat-006", batchNumber: "AMX-2025-01-006", productName: "Amoxicillin 500mg Capsules", currentFacilityId: "fac-6", currentFacilityName: "CarePlus Pharmacy Lahore", currentFacilityType: "pharmacy", status: "expired", custodyStatus: "Quarantined at pharmacy" },
];

export const notifications: Notification[] = [
  { id:"n1", type:"critical_temperature_alert", title:"Critical temperature excursion", message:"SNS-004 recorded -9.5°C for vaccine shipment SHP-1004 (limit -25 to -15°C).", severity:"critical", read:false, createdAt:"2026-12-16T09:06:00Z", entityType:"excursion", entityId:"EXC-002", link:"/excursions/EXC-002" },
  { id:"n2", type:"recall_issued", title:"Recall issued: RCL-2026-NP-001", message:"Class I recall initiated for VAC-2026-06-004 (COVID-19 mRNA Vaccine).", severity:"critical", read:false, createdAt:"2026-12-16T09:01:00Z", entityType:"recall", entityId:"RCL-001", link:"/recalls/RCL-001" },
  { id:"n3", type:"quarantine_initiated", title:"Quarantine initiated", message:"Batch VAC-2026-06-004 quarantined due to cold-chain breach.", severity:"warning", read:false, createdAt:"2026-12-16T08:46:00Z", entityType:"quarantine", entityId:"QR-001", link:"/quarantine" },
  { id:"n4", type:"temperature_excursion", title:"Temperature excursion detected", message:"SNS-001 exceeded 8°C on SHP-1002 (Insulin). Investigation required.", severity:"warning", read:true, createdAt:"2026-12-16T07:25:00Z", entityType:"excursion", entityId:"EXC-001", link:"/excursions/EXC-001" },
  { id:"n5", type:"duplicate_serial", title:"Duplicate serial scan detected", message:"SN-AMX-000201 scanned at two locations within an impossible travel window.", severity:"critical", read:false, createdAt:"2026-12-15T14:20:00Z", entityType:"counterfeit", entityId:"CF-001", link:"/counterfeit" },
  { id:"n6", type:"shipment_delay", title:"Shipment delayed", message:"SHP-1003 arrived 13 hours late at CarePlus Pharmacy Islamabad.", severity:"warning", read:true, createdAt:"2026-12-14T09:05:00Z", entityType:"shipment", entityId:"SHP-1003", link:"/shipments/SHP-1003" },
  { id:"n7", type:"sensor_offline", title:"Sensor offline", message:"SNS-005 (Pharmacy Fridge Sensor) has been offline since 2026-12-15 18:00.", severity:"warning", read:false, createdAt:"2026-12-15T18:10:00Z", entityType:"sensor", entityId:"SNS-005", link:"/cold-chain" },
  { id:"n8", type:"expiry_warning", title:"Expiry warning", message:"Batch AMX-2025-01-006 expires on 2026-12-31. 120 units remain in distribution.", severity:"warning", read:true, createdAt:"2026-12-10T08:00:00Z", entityType:"batch", entityId:"bat-006", link:"/batches/bat-006" },
];

export const counterfeitAlerts: CounterfeitAlert[] = [
  { id:"CF-001", serialId:"SN-AMX-000201", type:"duplicate_scan", riskScore:92, status:"suspicious", firstScanLocation:"CarePlus Pharmacy Islamabad, PK", secondScanLocation:"Unknown retailer, Peshawar, PK", firstScanAt:"2026-12-10T11:20:00Z", secondScanAt:"2026-12-15T14:15:00Z", distanceKm:155, timeDeltaMinutes:7335, reason:"Same serial verified at pharmacy then scanned again at distant unknown location.", investigationNotes:"Assigned to QA for field investigation." },
  { id:"CF-002", serialId:"SN-INS-000999", type:"invalid_serial_attempt", riskScore:78, status:"under_investigation", firstScanLocation:"CarePlus Pharmacy Lahore, PK", firstScanAt:"2026-12-14T09:00:00Z", reason:"Serial format valid but not found in manufacturer-issued range for batch INS-2026-05-002." },
  { id:"CF-003", serialId:"SN-AMX-000202", type:"impossible_location", riskScore:88, status:"confirmed_counterfeit", firstScanLocation:"CarePlus Pharmacy Lahore, PK", secondScanLocation:"Dubai, UAE", firstScanAt:"2026-12-12T10:00:00Z", secondScanAt:"2026-12-12T11:00:00Z", distanceKm:1980, timeDeltaMinutes:60, reason:"Impossible travel distance between scans (1980 km in 60 minutes).", investigationNotes:"Confirmed counterfeit. Regulatory report filed." },
];

export const auditEvents: AuditEvent[] = [
  { id:"ae-001", eventType:"BATCH_CREATED", entityType:"batch", entityId:"bat-002", actor:"Amina Khan", actorRole:"manufacturer", organization:"NovaPharm Manufacturing", timestamp:"2026-05-10T08:00:00Z", previousHash:"GENESIS_0000000000000000", currentHash:"a1f9c2d4e6b8a0c1d2e3f4a5b6c7d8e9f001", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ batchNumber:"INS-2026-05-002", quantity:2000, productId:"prd-002" } },
  { id:"ae-002", eventType:"SERIALS_GENERATED", entityType:"batch", entityId:"bat-002", actor:"Amina Khan", actorRole:"manufacturer", organization:"NovaPharm Manufacturing", timestamp:"2026-05-10T09:00:00Z", previousHash:"a1f9c2d4e6b8a0c1d2e3f4a5b6c7d8e9f001", currentHash:"b2e8d3c4f5a6b7c8d9e0f1a2b3c4d5e6f002", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ rangeStart:"SN-INS-000001", rangeEnd:"SN-INS-002000", count:2000 } },
  { id:"ae-003", eventType:"AGGREGATION_CREATED", entityType:"container", entityId:"PAL-INS-001", actor:"Amina Khan", actorRole:"manufacturer", organization:"NovaPharm Manufacturing", timestamp:"2026-05-12T10:00:00Z", previousHash:"b2e8d3c4f5a6b7c8d9e0f1a2b3c4d5e6f002", currentHash:"c3d7e4f5a6b7c8d9e0f1a2b3c4d5e6f7a003", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ containerType:"pallet", childCount:2 } },
  { id:"ae-004", eventType:"SHIPMENT_DISPATCHED", entityType:"shipment", entityId:"SHP-1002", actor:"Amina Khan", actorRole:"manufacturer", organization:"NovaPharm Manufacturing", timestamp:"2026-12-15T07:00:00Z", previousHash:"c3d7e4f5a6b7c8d9e0f1a2b3c4d5e6f7a003", currentHash:"d4c6f5a6b7c8d9e0f1a2b3c4d5e6f7a8b004", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ origin:"fac-1", destination:"fac-3", carrier:"ColdRoute Logistics" } },
  { id:"ae-005", eventType:"CUSTODY_TRANSFER", entityType:"shipment", entityId:"SHP-1002", actor:"Usman Raza", actorRole:"logistics_operator", organization:"ColdRoute Logistics", timestamp:"2026-12-15T07:30:00Z", previousHash:"d4c6f5a6b7c8d9e0f1a2b3c4d5e6f7a8b004", currentHash:"e5b5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c005", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ from:"org-mfg-1", to:"org-log-1", status:"completed" } },
  { id:"ae-006", eventType:"TEMPERATURE_EXCURSION", entityType:"shipment", entityId:"SHP-1002", actor:"System", organization:"PharmaTrace Platform", timestamp:"2026-12-16T07:25:00Z", previousHash:"e5b5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c005", currentHash:"f6a4b7c8d9e0f1a2b3c4d5e6f7a8b9c0d006", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ sensorId:"SNS-001", maxTempC:9.9, severity:"medium" } },
  { id:"ae-007", eventType:"RECALL_INITIATED", entityType:"recall", entityId:"RCL-001", actor:"Dr. Hina Saeed", actorRole:"qa_officer", organization:"NovaPharm Manufacturing", timestamp:"2026-12-16T09:00:00Z", previousHash:"f6a4b7c8d9e0f1a2b3c4d5e6f7a8b9c0d006", currentHash:"07a3b8c9d0e1f2a3b4c5d6e7f8a9b0c1d007", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ reference:"RCL-2026-NP-001", severity:"class_i", batchIds:["bat-004"] } },
  { id:"ae-008", eventType:"VERIFICATION_RESULT", entityType:"serial", entityId:"SN-AMX-000201", actor:"Sara Malik", actorRole:"pharmacy", organization:"CarePlus Pharmacy Group", timestamp:"2026-12-10T11:20:00Z", previousHash:"07a3b8c9d0e1f2a3b4c5d6e7f8a9b0c1d007", currentHash:"18b2c9d0e1f2a3b4c5d6e7f8a9b0c1d2e008", signatureStatus:"signed", chainVerificationStatus:"valid", payload:{ result:"authentic", facilityId:"fac-5" } },
];

export const dashboardStats: DashboardStats = {
  totalProducts: 5,
  activeBatches: 4,
  serializedPacks: 23500,
  activeShipments: 3,
  productsInTransit: 3500,
  activeSensors: 4,
  temperatureExcursions: 2,
  quarantinedProducts: 2,
  activeRecalls: 1,
  expiringProducts: 1,
  verificationRequests: 1284,
  counterfeitAlerts: 2,
};
