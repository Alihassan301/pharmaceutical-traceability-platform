export const APP_NAME = "PharmaTrace";
export const APP_TAGLINE = "Pharmaceutical Traceability & Cold-Chain Monitoring";

export const ROLES = [
  "manufacturer",
  "distributor",
  "pharmacy",
  "logistics_operator",
  "qa_officer",
  "regulatory_auditor",
  "system_admin",
] as const;

export const ROLE_LABELS: Record<string, string> = {
  manufacturer: "Manufacturer",
  distributor: "Distributor",
  pharmacy: "Pharmacy",
  logistics_operator: "Logistics Operator",
  qa_officer: "Quality Assurance Officer",
  regulatory_auditor: "Regulatory Auditor",
  system_admin: "System Administrator",
};

export const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard", roles: "all" },
  { label: "Products", href: "/products", icon: "Package", roles: ["manufacturer","distributor","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Batches", href: "/batches", icon: "Boxes", roles: ["manufacturer","distributor","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Serialization", href: "/serialization", icon: "QrCode", roles: ["manufacturer","distributor","pharmacy","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Aggregation", href: "/aggregation", icon: "Layers", roles: ["manufacturer","distributor","logistics_operator","qa_officer","system_admin"] },
  { label: "Shipments", href: "/shipments", icon: "Truck", roles: ["manufacturer","distributor","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Custody Tracking", href: "/custody", icon: "FileSignature", roles: ["manufacturer","distributor","pharmacy","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Cold Chain Monitoring", href: "/cold-chain", icon: "ThermometerSnowflake", roles: ["manufacturer","distributor","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Excursions", href: "/excursions", icon: "AlertTriangle", roles: ["manufacturer","distributor","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Quarantine", href: "/quarantine", icon: "ShieldAlert", roles: ["manufacturer","distributor","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Recalls", href: "/recalls", icon: "OctagonAlert", roles: ["manufacturer","distributor","pharmacy","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Pharmacy Verification", href: "/verification", icon: "BadgeCheck", roles: ["pharmacy","distributor","regulatory_auditor","system_admin"] },
  { label: "Counterfeit Detection", href: "/counterfeit", icon: "ScanEye", roles: ["manufacturer","distributor","pharmacy","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Facilities", href: "/facilities", icon: "Building2", roles: ["manufacturer","distributor","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Geographic Tracking", href: "/tracking", icon: "MapPinned", roles: ["manufacturer","distributor","logistics_operator","qa_officer","regulatory_auditor","system_admin"] },
  { label: "Audit Ledger", href: "/audit", icon: "ScrollText", roles: ["qa_officer","regulatory_auditor","system_admin","manufacturer"] },
  { label: "Analytics & Reports", href: "/analytics", icon: "ChartColumn", roles: ["manufacturer","distributor","qa_officer","regulatory_auditor","system_admin"] },
  { label: "User Management", href: "/users", icon: "Users", roles: ["system_admin","regulatory_auditor"] },
  { label: "Settings", href: "/settings", icon: "Settings", roles: "all" },
] as const;

export const DATA_MODE = process.env.NEXT_PUBLIC_DATA_MODE || "mock";
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";
