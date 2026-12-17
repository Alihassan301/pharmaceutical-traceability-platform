import { notifications, counterfeitAlerts, custodyEvents, sensors, sensorReadings, excursions, quarantineRecords, recalls, recallAffected, auditEvents, dashboardStats } from "./data-ops2";
import { products, batches, facilities, users, organizations } from "./data";
import { serialNumbers, aggregations, shipments } from "./data-ops";

export {
  products, batches, facilities, users, organizations,
  serialNumbers, aggregations, shipments,
  notifications, counterfeitAlerts, custodyEvents, sensors, sensorReadings,
  excursions, quarantineRecords, recalls, recallAffected, auditEvents, dashboardStats,
};

export function getProduct(id: string) { return products.find(p => p.id === id); }
export function getBatch(id: string) { return batches.find(b => b.id === id); }
export function getShipment(id: string) { return shipments.find(s => s.id === id); }
export function getSerial(id: string) { return serialNumbers.find(s => s.id === id); }
export function getFacility(id: string) { return facilities.find(f => f.id === id); }
export function getRecall(id: string) { return recalls.find(r => r.id === id); }
export function getAggregation(id: string) { return aggregations.find(a => a.id === id); }
export function getExcursion(id: string) { return excursions.find(e => e.id === id); }
export function getAuditEvent(id: string) { return auditEvents.find(e => e.id === id); }
