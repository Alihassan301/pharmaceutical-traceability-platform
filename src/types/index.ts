export type Role =
  | "manufacturer"
  | "distributor"
  | "pharmacy"
  | "logistics_operator"
  | "qa_officer"
  | "regulatory_auditor"
  | "system_admin";

export type ProductStatus = "active" | "inactive" | "discontinued";
export type BatchStatus = "created" | "released" | "in_transit" | "partially_distributed" | "distributed" | "recalled" | "expired" | "quarantined";
export type SerialStatus = "generated" | "packed" | "in_transit" | "delivered" | "verified" | "recalled" | "quarantined" | "expired" | "decommissioned";
export type ShipmentStatus = "draft" | "created" | "ready_for_dispatch" | "dispatched" | "in_transit" | "arrived" | "received" | "delayed" | "cancelled";
export type TransferStatus = "pending" | "accepted" | "rejected" | "completed";
export type ExcursionSeverity = "low" | "medium" | "high" | "critical";
export type ExcursionStatus = "open" | "investigating" | "resolved" | "closed";
export type QuarantineStatus = "active" | "pending_release" | "released" | "rejected";
export type RecallStatus = "draft" | "active" | "acknowledged" | "in_progress" | "closed";
export type RecallSeverity = "class_i" | "class_ii" | "class_iii";
export type FacilityType = "manufacturer" | "warehouse" | "distributor" | "logistics_hub" | "pharmacy" | "hospital" | "regulatory_facility";
export type NotificationType = "temperature_excursion" | "critical_temperature_alert" | "shipment_delay" | "shipment_arrival" | "recall_issued" | "recall_ack_pending" | "quarantine_initiated" | "suspicious_scan" | "duplicate_serial" | "sensor_offline" | "expiry_warning" | "security_event" | "recall" | "security" | "excursion" | "custody" | "verification" | "system" | "info";
export type VerificationResultStatus = "authentic" | "invalid_serial" | "unknown_product" | "duplicate_scan" | "recalled" | "quarantined" | "expired" | "suspicious_location" | "verification_failed";
export type SensorStatus = "online" | "offline" | "warning" | "critical";
export type AuditVerificationStatus = "valid" | "invalid" | "broken_link" | "signature_failed" | "pending";

export interface Organization {
  id: string;
  name: string;
  type: "manufacturer" | "distributor" | "pharmacy" | "regulator" | "logistics" | "admin";
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  organizationId: string;
  organizationName: string;
  facilityId?: string;
  facilityName?: string;
  status: "active" | "inactive";
  lastLoginAt?: string;
  createdAt: string;
  // Legacy aliases used in early demo code; normalized by services/store where needed.
  orgId?: string;
  orgName?: string;
  phone?: string;
}

export interface Product {
  id: string;
  name: string;
  genericName: string;
  brandName: string;
  manufacturer: string;
  manufacturerOrgId: string;
  description: string;
  dosageForm: string;
  strength: string;
  packagingInfo: string;
  storageMinC: number;
  storageMaxC: number;
  shelfLifeMonths: number;
  regulatoryInfo: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Batch {
  id: string;
  batchNumber: string;
  productId: string;
  productName: string;
  manufacturer: string;
  manufacturerOrgId: string;
  manufacturingDate: string;
  expiryDate: string;
  quantity: number;
  serialRangeStart?: string;
  serialRangeEnd?: string;
  status: BatchStatus;
  createdAt: string;
  createdBy: string;
}

export interface SerialNumber {
  id: string;
  batchId: string;
  batchNumber: string;
  productId: string;
  productName: string;
  status: SerialStatus;
  currentFacilityId?: string;
  currentFacilityName?: string;
  currentCustodianOrgId?: string;
  currentCustodianName?: string;
  parentContainerId?: string;
  parentContainerType?: "case" | "pallet";
  lastVerifiedAt?: string;
  lastScannedAt?: string;
  createdAt: string;
}

export type ContainerType = "case" | "pallet";

export interface Aggregation {
  id: string;
  containerType: ContainerType;
  parentContainerId?: string;
  batchId?: string;
  batchNumber?: string;
  productName?: string;
  childIds: string[];
  childCount: number;
  facilityId: string;
  facilityName: string;
  status: "open" | "sealed" | "in_transit" | "unpacked" | "quarantined";
  createdAt: string;
  createdBy: string;
  history: AggregationHistoryEvent[];
}

export interface AggregationHistoryEvent {
  id: string;
  action: "created" | "packed" | "unpacked" | "repacked" | "moved" | "partial_return";
  description: string;
  actor: string;
  timestamp: string;
}

export interface Shipment {
  id: string;
  originFacilityId: string;
  originFacilityName: string;
  destinationFacilityId: string;
  destinationFacilityName: string;
  dispatchDate?: string;
  expectedArrival?: string;
  actualArrival?: string;
  carrier: string;
  vehicleInfo: string;
  originName?: string;
  destinationName?: string;
  custodianName?: string;
  custodianOrgId?: string;
  notes?: string;
  productIds: string[];
  batchIds: string[];
  containerIds: string[];
  serialCount: number;
  status: ShipmentStatus;
  temperatureMonitoring: "normal" | "warning" | "critical" | "no_sensor";
  currentLocationNote?: string;
  createdAt: string;
  createdBy: string;
}

export interface CustodyEvent {
  id: string;
  shipmentId?: string;
  entityType: "serial" | "container" | "batch" | "shipment";
  entityId: string;
  fromOrgId?: string;
  fromOrgName?: string;
  toOrgId: string;
  toOrgName: string;
  fromFacilityId?: string;
  fromFacilityName?: string;
  toFacilityId: string;
  toFacilityName: string;
  transferDate: string;
  status: TransferStatus;
  authorizedBy: string;
  authorizedByRole: Role;
  signatureStatus: "signed" | "pending" | "failed";
  notes?: string;
}

export interface Sensor {
  id: string;
  name: string;
  shipmentId?: string;
  facilityId?: string;
  facilityName?: string;
  status: SensorStatus;
  lastReadingAt?: string;
  lastTemperatureC?: number;
  batteryPercent?: number;
}

export interface SensorReading {
  id: string;
  sensorId: string;
  shipmentId?: string;
  facilityId?: string;
  timestamp: string;
  recordedAt?: string;
  temperatureC: number;
  humidityPercent?: number;
  humidityPct?: number;
  isOutOfOrder?: boolean;
  breach?: boolean;
  missing?: boolean;
  lat?: number;
  lng?: number;
  locationLabel?: string;
}

export interface Excursion {
  id: string;
  sensorId: string;
  shipmentId: string;
  batchIds: string[];
  productNames: string[];
  startTime: string;
  endTime?: string;
  minTempC: number;
  maxTempC: number;
  allowedMinC: number;
  allowedMaxC: number;
  durationMinutes: number;
  detectedAt?: string;
  reason?: string;
  batchNumber?: string;
  productName?: string;
  minAllowedC?: number;
  maxAllowedC?: number;
  recommendedAction?: string;
  timeWeightedEvaluation: string;
  affectedProductCount: number;
  severity: ExcursionSeverity;
  status: ExcursionStatus;
  investigationNotes?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface QuarantineRecord {
  id: string;
  batchId: string;
  batchNumber: string;
  productName: string;
  serialIds: string[];
  shipmentId?: string;
  reason: string;
  notes?: string;
  relatedExcursionId?: string;
  relatedRecallId?: string;
  initiatedBy: string;
  initiatedAt: string;
  status: QuarantineStatus;
  releaseRequestedBy?: string;
  releaseRequestedAt?: string;
  releaseAuthorizedBy?: string;
  releaseNotes?: string;
}

export interface Recall {
  id: string;
  reference: string;
  productId: string;
  productName: string;
  batchIds: string[];
  batchNumbers: string[];
  reason: string;
  severity: RecallSeverity;
  description: string;
  initiatedAt: string;
  initiatedBy: string;
  status: RecallStatus;
  scopeType?: "product" | "batch" | "serial" | "facility" | "all";
  facilityIds?: string[];
  closedAt?: string;
  affectedPackCount: number;
  affectedFacilityCount: number;
  acknowledgmentProgressPercent: number;
}

export interface RecallAffectedPack {
  id?: string;
  recallId?: string;
  serialId: string;
  batchId: string;
  acknowledged?: boolean;
  acknowledgmentStatus?: string;
  notifiedAt?: string;
  location?: string;
  batchNumber: string;
  productName: string;
  currentFacilityId?: string;
  currentFacilityName?: string;
  currentFacilityType?: FacilityType;
  status: SerialStatus;
  custodyStatus?: string;
}

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  address: string;
  city: string;
  country: string;
  latitude?: number;
  longitude?: number;
  orgId?: string;
  orgName?: string;
  licenseNumber?: string;
  lat?: number;
  lng?: number;
  status?: "active" | "inactive";
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  operatingStatus: "active" | "inactive" | "maintenance";
  organizationId: string;
  organizationName: string;
}

export interface AuditEvent {
  id: string;
  eventType: string;
  action?: string;
  entityType: string;
  entityId: string;
  actor: string;
  actorName?: string;
  actorRole?: Role;
  organization: string;
  timestamp: string;
  previousHash: string;
  currentHash: string;
  signatureStatus: "signed" | "unsigned" | "failed";
  chainVerificationStatus: AuditVerificationStatus;
  payload: Record<string, unknown>;
  details?: string;
  metadata?: Record<string, unknown>;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  read: boolean;
  createdAt: string;
  entityType?: string;
  entityId?: string;
  link?: string;
}

export interface VerificationRequest {
  serialNumber: string;
  scannedAt?: string;
  location?: string;
  deviceId?: string;
}

export interface VerificationResult {
  status: VerificationResultStatus;
  message: string;
  serialNumber: string;
  productName?: string;
  batchNumber?: string;
  expiryDate?: string;
  manufacturer?: string;
  currentStatus?: string;
  verifiedAt: string;
  lastKnownFacility?: string;
  safetyInfo?: string;
}

export interface CounterfeitAlert {
  id: string;
  serialId: string;
  type: "duplicate_scan" | "impossible_location" | "suspicious_pattern" | "invalid_serial_attempt";
  riskScore: number;
  status: "normal" | "suspicious" | "under_investigation" | "confirmed_counterfeit";
  firstScanLocation: string;
  secondScanLocation?: string;
  firstScanAt: string;
  secondScanAt?: string;
  distanceKm?: number;
  timeDeltaMinutes?: number;
  reason: string;
  investigationNotes?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: unknown;
}

export interface DashboardStats {
  totalProducts: number;
  activeBatches: number;
  serializedPacks: number;
  activeShipments: number;
  productsInTransit: number;
  activeSensors: number;
  temperatureExcursions: number;
  quarantinedProducts: number;
  activeRecalls: number;
  expiringProducts: number;
  verificationRequests: number;
  counterfeitAlerts: number;
}
