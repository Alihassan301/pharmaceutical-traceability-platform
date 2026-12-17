import type { ApiError, PaginatedResponse } from "@/types";
import { API_BASE_URL } from "@/constants";

export class HttpError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
  constructor(err: ApiError) {
    super(err.message);
    this.name = "HttpError";
    this.status = err.status;
    this.code = err.code;
    this.details = err.details;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    // For real deployment, backend should use httpOnly cookie session.
    credentials: "include",
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let details: unknown;
    let code: string | undefined;
    try {
      const body = await res.json();
      message = body?.message || body?.error || message;
      code = body?.code;
      details = body;
    } catch {
      // ignore
    }
    throw new HttpError({ message, status: res.status, code, details });
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function paginate<T>(items: T[], page = 1, pageSize = 10, q?: string, filterFn?: (item: T, q: string) => boolean): PaginatedResponse<T> {
  const query = (q || "").trim().toLowerCase();
  const filtered = query && filterFn ? items.filter((i) => filterFn(i, query)) : items;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return { data: filtered.slice(start, start + pageSize), total, page: safePage, pageSize, totalPages };
}
