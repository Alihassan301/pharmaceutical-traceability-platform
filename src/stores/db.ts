import { create } from "zustand";
import { products as seedProducts, batches as seedBatches, facilities as seedFacilities, users as seedUsers, notifications as seedNotifications, serialNumbers as seedSerials, aggregations as seedAggs, shipments as seedShipments, custodyEvents as seedCustody, sensors as seedSensors, sensorReadings as seedReadings, excursions as seedExcursions, quarantineRecords as seedQuarantine, recalls as seedRecalls, recallAffected as seedAffected, auditEvents as seedAudit, counterfeitAlerts as seedCounterfeit } from "@/mocks/data-core";
import type { Product, Batch, SerialNumber, Aggregation, Shipment, CustodyEvent, SensorReading, Excursion, QuarantineRecord, Recall, Facility, AuditEvent, Notification, CounterfeitAlert, AggregationHistoryEvent, User, Sensor, Role } from "@/types";

function uid(prefix = "id") { return `${prefix}-${Math.random().toString(36).slice(2, 9)}`; }
function now() { return new Date().toISOString(); }

interface DB {
  products: Product[]; batches: Batch[]; serials: SerialNumber[]; aggregations: Aggregation[]; shipments: Shipment[];
  custody: CustodyEvent[]; sensors: Sensor[]; readings: SensorReading[]; excursions: Excursion[];
  quarantines: QuarantineRecord[]; recalls: Recall[]; recallAffected: typeof seedAffected; facilities: Facility[];
  audit: AuditEvent[]; notifications: Notification[]; counterfeit: CounterfeitAlert[]; users: User[];
  addProduct: (p: Omit<Product, "id"|"createdAt"|"updatedAt">) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  addBatch: (b: Omit<Batch, "id"|"createdAt">) => Batch;
  generateSerials: (batchId: string, count: number) => number;
  addAggregation: (a: Partial<Aggregation> & Pick<Aggregation,"containerType"|"childIds"|"facilityId"|"facilityName"|"status"|"createdBy">) => Aggregation;
  packContainer: (containerId: string, childIds: string[]) => { ok: boolean; error?: string };
  unpackContainer: (containerId: string, childId: string) => { ok: boolean; error?: string };
  addShipment: (s: Omit<Shipment, "id"|"createdAt">) => Shipment;
  updateShipmentStatus: (id: string, status: Shipment["status"]) => void;
  transferShipment: (shipmentId: string, payload: { toOrgId: string; toOrgName: string; toFacilityId: string; toFacilityName: string; notes?: string; actor: string; actorRole: Role; fromOrgId?: string; fromOrgName?: string; fromFacilityId?: string; fromFacilityName?: string; }) => CustodyEvent;
  addExcursionNote: (id: string, note: string, status: Excursion["status"]) => void;
  addQuarantine: (q: Omit<QuarantineRecord, "id"|"initiatedAt"|"status">) => QuarantineRecord;
  releaseQuarantine: (id: string, actor: string) => void;
  addRecall: (r: Omit<Recall, "id"|"initiatedAt"|"status"|"acknowledgmentProgressPercent"|"affectedPackCount"|"affectedFacilityCount">) => Recall;
  addFacility: (f: Omit<Facility, "id">) => Facility;
  updateFacility: (id: string, patch: Partial<Facility>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<Notification,"id"|"createdAt"|"read">) => void;
  addAudit: (e: { eventType?: string; action?: string; entityType: string; entityId: string; actor?: string; actorName?: string; actorRole?: Role; organization?: string; payload?: Record<string, unknown>; details?: string; signatureStatus?: AuditEvent["signatureStatus"]; chainVerificationStatus?: AuditEvent["chainVerificationStatus"] }) => AuditEvent;
  addUser: (u: Omit<User,"id"|"createdAt">) => User;
  updateUser: (id: string, patch: Partial<User>) => void;
}

export const useDb = create<DB>((set, get) => ({
  products: [...seedProducts], batches: [...seedBatches], serials: [...seedSerials], aggregations: [...seedAggs], shipments: [...seedShipments],
  custody: [...seedCustody], sensors: [...seedSensors], readings: [...seedReadings], excursions: [...seedExcursions],
  quarantines: [...seedQuarantine], recalls: [...seedRecalls], recallAffected: [...seedAffected], facilities: [...seedFacilities],
  audit: [...seedAudit], notifications: [...seedNotifications], counterfeit: [...seedCounterfeit], users: [...seedUsers],
  addProduct: (p) => { const item: Product = { ...p, id: uid("prd"), createdAt: now(), updatedAt: now() }; set(s=>({products:[item,...s.products]})); return item; },
  updateProduct: (id, patch) => set(s=>({products: s.products.map(p=>p.id===id?{...p,...patch,updatedAt:now()}:p)})),
  addBatch: (b) => { const item: Batch = { ...b, id: uid("bat"), createdAt: now() }; set(s=>({batches:[item,...s.batches]})); return item; },
  generateSerials: (batchId, count) => {
    const b = get().batches.find(x=>x.id===batchId); if(!b) return 0;
    const existing = get().serials.filter(s=>s.batchId===batchId).length;
    const prefix = b.batchNumber.split("-")[0] || "SN";
    const newOnes: SerialNumber[] = Array.from({length:count}).map((_,i)=>({ id: `SN-${prefix}-${String(existing+i+1).padStart(6,"0")}-${Math.random().toString(36).slice(2,5).toUpperCase()}`, batchId: b.id, batchNumber: b.batchNumber, productId: b.productId, productName: b.productName, status: "generated", currentFacilityId: "fac-1", currentFacilityName: "NovaPharm Plant Lahore", currentCustodianOrgId: b.manufacturerOrgId, currentCustodianName: b.manufacturer, createdAt: now() }));
    set(s=>({serials:[...newOnes,...s.serials], batches: s.batches.map(x=>x.id===batchId?{...x, serialRangeStart: x.serialRangeStart || newOnes[0]?.id, serialRangeEnd: newOnes[newOnes.length-1]?.id}:x)}));
    return newOnes.length;
  },
  addAggregation: (a) => { const id = a.id || uid(a.containerType === "pallet" ? "PAL" : "CASE"); const item: Aggregation = { id, containerType: a.containerType, parentContainerId: a.parentContainerId, batchId: a.batchId, batchNumber: a.batchNumber, productName: a.productName, childIds: a.childIds||[], childCount: (a.childIds||[]).length, facilityId: a.facilityId, facilityName: a.facilityName, status: a.status, createdAt: now(), createdBy: a.createdBy, history: a.history || [{id:uid("ah"), action:"created", description:`${a.containerType} ${id} created`, actor:a.createdBy, timestamp: now()}] as AggregationHistoryEvent[] }; set(s=>({aggregations:[item,...s.aggregations]})); return item; },
  packContainer: (containerId, childIds) => {
    const s = get(); const container = s.aggregations.find(a=>a.id===containerId);
    if(!container) return {ok:false,error:"Container not found."};
    if(container.status === "quarantined") return {ok:false,error:"Cannot pack into a quarantined container."};
    for(const cid of childIds){
      if(container.containerType === "case"){
        const serial = s.serials.find(x=>x.id===cid);
        if(!serial) return {ok:false,error:`Serial ${cid} not found.`};
        if(serial.parentContainerId && serial.parentContainerId !== containerId) return {ok:false,error:`Serial ${cid} is already assigned to ${serial.parentContainerId}. Unpack first.`};
        if(["quarantined","recalled","expired","decommissioned"].includes(serial.status)) return {ok:false,error:`Serial ${cid} is ${serial.status} and cannot be packed without proper authorization.`};
      } else {
        const childCase = s.aggregations.find(x=>x.id===cid && x.containerType==="case");
        if(!childCase) return {ok:false,error:`Case ${cid} not found.`};
        if(childCase.parentContainerId && childCase.parentContainerId !== containerId) return {ok:false,error:`Case ${cid} is already assigned to ${childCase.parentContainerId}.`};
        if(childCase.status === "quarantined") return {ok:false,error:`Case ${cid} is quarantined.`};
      }
    }
    set(state => {
      const aggs = state.aggregations.map(a => {
        if(a.id !== containerId) { if(container.containerType === "pallet" && a.containerType === "case" && childIds.includes(a.id)) return { ...a, parentContainerId: containerId }; return a; }
        const merged = Array.from(new Set([...a.childIds, ...childIds]));
        return { ...a, childIds: merged, childCount: merged.length, status: a.status === "open" ? "sealed" : a.status, history: [...a.history, {id:uid("ah"), action:"packed" as const, description:`Packed ${childIds.length} item(s): ${childIds.join(", ")}`, actor:"Current User", timestamp: now()}] };
      });
      const serials = state.serials.map(sn => (container.containerType === "case" && childIds.includes(sn.id)) ? { ...sn, parentContainerId: containerId, parentContainerType: "case" as const, status: sn.status === "generated" ? "packed" as const : sn.status } : sn);
      return { aggregations: aggs, serials };
    });
    return {ok:true};
  },
  unpackContainer: (containerId, childId) => {
    const container = get().aggregations.find(a=>a.id===containerId);
    if(!container) return {ok:false,error:"Container not found."};
    if(!container.childIds.includes(childId)) return {ok:false,error:"Item is not in this container."};
    set(state => {
      const aggs = state.aggregations.map(a => {
        if(a.id === containerId) { const next = a.childIds.filter(x=>x!==childId); return { ...a, childIds: next, childCount: next.length, status: "open" as const, history: [...a.history, {id:uid("ah"), action:"unpacked" as const, description:`Unpacked ${childId}`, actor:"Current User", timestamp: now()}] }; }
        if(a.id === childId && a.containerType === "case") return { ...a, parentContainerId: undefined };
        return a;
      });
      const serials = state.serials.map(sn => sn.id===childId ? { ...sn, parentContainerId: undefined, parentContainerType: undefined } : sn);
      return { aggregations: aggs, serials };
    });
    return {ok:true};
  },
  addShipment: (s) => { const item: Shipment = { ...s, id: `SHP-${Math.floor(1000 + Math.random()*9000)}`, createdAt: now() }; set(st=>({shipments:[item,...st.shipments]})); return item; },
  updateShipmentStatus: (id, status) => set(s=>({shipments: s.shipments.map(x=>x.id===id?{...x, status, ...(status==="dispatched"?{dispatchDate:x.dispatchDate||now()}:{}), ...((status==="received"||status==="arrived")?{actualArrival:x.actualArrival||now()}:{} ) }:x)})),
  transferShipment: (shipmentId, payload) => { const ev: CustodyEvent = { id: uid("ce"), shipmentId, entityType: "shipment", entityId: shipmentId, fromOrgId: payload.fromOrgId, fromOrgName: payload.fromOrgName, toOrgId: payload.toOrgId, toOrgName: payload.toOrgName, fromFacilityId: payload.fromFacilityId, fromFacilityName: payload.fromFacilityName, toFacilityId: payload.toFacilityId, toFacilityName: payload.toFacilityName, transferDate: now(), status: "pending", authorizedBy: payload.actor, authorizedByRole: payload.actorRole, signatureStatus: "pending", notes: payload.notes }; set(s=>({custody:[ev,...s.custody]})); return ev; },
  addExcursionNote: (id, note, status) => set(s=>({excursions: s.excursions.map(e=>e.id===id?{...e, investigationNotes: note, status, ...((status==="resolved"||status==="closed")?{resolvedAt: now(), resolvedBy:"Current User"}:{} )}:e)})),
  addQuarantine: (q) => { const item: QuarantineRecord = { ...q, id: uid("QR"), initiatedAt: now(), status:"active" }; set(s=>({quarantines:[item,...s.quarantines]})); return item; },
  releaseQuarantine: (id, actor) => set(s=>({quarantines: s.quarantines.map(q=>q.id===id?{...q, status:"released", releaseAuthorizedBy: actor, releaseRequestedAt: q.releaseRequestedAt || now() }:q)})),
  addRecall: (r) => { const item: Recall = { ...r, id: uid("RCL"), initiatedAt: now(), status:"active", acknowledgmentProgressPercent:0, affectedPackCount:0, affectedFacilityCount:0 }; set(s=>({recalls:[item,...s.recalls]})); return item; },
  addFacility: (f) => { const item: Facility = { ...f, id: uid("fac") }; set(s=>({facilities:[item,...s.facilities]})); return item; },
  updateFacility: (id, patch) => set(s=>({facilities: s.facilities.map(f=>f.id===id?{...f,...patch}:f)})),
  markNotificationRead: (id) => set(s=>({notifications: s.notifications.map(n=>n.id===id?{...n, read:true}:n)})),
  markAllNotificationsRead: () => set(s=>({notifications: s.notifications.map(n=>({...n, read:true}))})),
  addNotification: (n) => set(s=>({notifications: [{...n, id: uid("n"), createdAt: now(), read:false}, ...s.notifications]})),
  addAudit: (e) => { const prev = get().audit[get().audit.length-1]; const eventType = e.eventType || e.action || "EVENT_RECORDED"; const actor = e.actor || e.actorName || "System"; const item: AuditEvent = { id: uid("ae"), eventType, action: eventType, entityType: e.entityType, entityId: e.entityId, actor, actorName: actor, actorRole: e.actorRole, organization: e.organization || "PharmaTrace Demo", timestamp: now(), previousHash: prev?.currentHash || "GENESIS", currentHash: `hash-${Math.random().toString(16).slice(2,14)}${Math.random().toString(16).slice(2,14)}`, chainVerificationStatus: e.chainVerificationStatus || "valid", signatureStatus: e.signatureStatus || "signed", payload: e.payload || (e.details ? { details: e.details } : {}), details: e.details } as AuditEvent; set(s=>({audit:[...s.audit,item]})); return item; },
  addUser: (u) => { const item: User = { ...u, id: uid("u"), createdAt: now() }; set(s=>({users:[item,...s.users]})); return item; },
  updateUser: (id, patch) => set(s=>({users: s.users.map(u=>u.id===id?{...u,...patch}:u)})),
}));
