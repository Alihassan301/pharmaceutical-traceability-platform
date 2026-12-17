// Centralized API endpoint contracts.
// Documented endpoints are marked as CONFIRMED.
// Others are PENDING BACKEND CONFIRMATION - the frontend uses typed contracts + mock adapter until available.

export const endpoints = {
  // CONFIRMED (per capstone spec)
  batches: {
    create: "/batches", // POST
    list: "/batches", // PENDING (convenience)
    detail: (id: string) => `/batches/${id}`, // PENDING
  },
  aggregations: {
    create: "/aggregations", // POST
    list: "/aggregations", // PENDING
    detail: (id: string) => `/aggregations/${id}`, // PENDING
  },
  shipments: {
    create: "/shipments", // PENDING (listed in spec context)
    list: "/shipments", // PENDING
    detail: (id: string) => `/shipments/${id}`, // PENDING
    transfer: (id: string) => `/shipments/${id}/transfer`, // POST CONFIRMED
  },
  verify: {
    verify: "/verify", // POST CONFIRMED
  },
  recalls: {
    create: "/recalls", // POST CONFIRMED
    list: "/recalls", // PENDING
    detail: (id: string) => `/recalls/${id}`, // PENDING
    affected: (id: string) => `/recalls/${id}/affected`, // GET CONFIRMED
  },

  // PENDING BACKEND CONFIRMATION (frontend contracts)
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    me: "/auth/me",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  products: { list: "/products", detail: (id: string) => `/products/${id}`, create: "/products", update: (id: string) => `/products/${id}` },
  serials: { list: "/serials", detail: (id: string) => `/serials/${encodeURIComponent(id)}`, generate: "/serials/generate" },
  custody: { list: "/custody-events", byEntity: (type: string, id: string) => `/custody-events?entityType=${type}&entityId=${encodeURIComponent(id)}` },
  sensors: { list: "/sensors", detail: (id: string) => `/sensors/${id}`, readings: (id: string) => `/sensors/${id}/readings` },
  excursions: { list: "/excursions", detail: (id: string) => `/excursions/${id}` },
  quarantine: { list: "/quarantine", detail: (id: string) => `/quarantine/${id}` },
  facilities: { list: "/facilities", detail: (id: string) => `/facilities/${id}`, create: "/facilities", update: (id: string) => `/facilities/${id}` },
  audit: { list: "/audit-events", detail: (id: string) => `/audit-events/${id}`, verifyChain: "/audit-events/verify-chain" },
  notifications: { list: "/notifications", markRead: (id: string) => `/notifications/${id}/read` },
  users: { list: "/users", detail: (id: string) => `/users/${id}` },
  dashboard: { stats: "/dashboard/stats" },
  counterfeit: { list: "/counterfeit-alerts" },
} as const;
