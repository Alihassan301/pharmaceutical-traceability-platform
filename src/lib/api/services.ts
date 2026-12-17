import { apiFetch } from "./client";
import { endpoints } from "./endpoints";
import type { Batch, Recall, RecallAffectedPack, VerificationRequest, VerificationResult, PaginatedResponse } from "@/types";

// CONFIRMED backend endpoint contracts from capstone spec
export const batchApi = {
  create: (payload: Partial<Batch>) => apiFetch<Batch>(endpoints.batches.create, { method: "POST", body: JSON.stringify(payload) }),
};
export const aggregationApi = {
  create: (payload: unknown) => apiFetch<unknown>(endpoints.aggregations.create, { method: "POST", body: JSON.stringify(payload) }),
};
export const shipmentApi = {
  transfer: (id: string, payload: unknown) => apiFetch<unknown>(endpoints.shipments.transfer(id), { method: "POST", body: JSON.stringify(payload) }),
};
export const verifyApi = {
  verify: (
    payload: Omit<VerificationRequest, "serialNumber"> & {
      serialNumber?: string;
      serialId?: string;
      batchNumber?: string;
      productId?: string;
      notes?: string;
    }
  ) =>
    apiFetch<VerificationResult>(endpoints.verify.verify, {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        serialNumber: payload.serialNumber || payload.serialId || "",
      }),
    }),
};
// Backward-compatible alias used by UI code.
export const verificationApi = verifyApi;
export const recallApi = {
  create: (payload: Partial<Recall> & { serialIds?: string[]; facilityIds?: string[]; scopeType?: string }) => apiFetch<Recall>(endpoints.recalls.create, { method: "POST", body: JSON.stringify(payload) }),
  affected: (id: string, params?: { page?: number; pageSize?: number; q?: string; limit?: number; acknowledgmentStatus?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.pageSize) sp.set("pageSize", String(params.pageSize));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.q) sp.set("q", params.q);
    if (params?.acknowledgmentStatus) sp.set("acknowledgmentStatus", params.acknowledgmentStatus);
    const qs = sp.toString();
    return apiFetch<PaginatedResponse<RecallAffectedPack>>(`${endpoints.recalls.affected(id)}${qs ? `?${qs}` : ""}`);
  },
};

// PENDING BACKEND CONFIRMATION - typed contracts/placeholders
export const productsApi = {
  list: () => apiFetch<unknown>(endpoints.products.list),
  detail: (id: string) => apiFetch<unknown>(endpoints.products.detail(id)),
  create: (payload: unknown) => apiFetch<unknown>(endpoints.products.create, { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: unknown) => apiFetch<unknown>(endpoints.products.update(id), { method: "PUT", body: JSON.stringify(payload) }),
};
