"use client";
import { useMemo, useState } from "react";
import { Input } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

export interface Column<T> { key: string; header: string; render?: (row: T) => React.ReactNode; className?: string; sortable?: boolean; }

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = "Search...",
  searchKeys = [],
  pageSize = 10,
  actions,
  filters,
  rowKey = (r: any) => r.id,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
}: {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKeys?: string[];
  pageSize?: number;
  actions?: React.ReactNode;
  filters?: React.ReactNode;
  rowKey?: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    let rows = [...data];
    const query = q.trim().toLowerCase();
    if (query) rows = rows.filter((r) => (searchKeys.length ? searchKeys : Object.keys(r)).some((k) => String(r[k] ?? "").toLowerCase().includes(query)));
    if (sortKey) rows.sort((a, b) => { const s = String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? ""), undefined, { numeric: true }); return sortDir === "asc" ? s : -s; });
    return rows;
  }, [data, q, sortKey, sortDir, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex flex-1 gap-3 flex-col sm:flex-row">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={searchPlaceholder} className="pl-9" />
          </div>
          {filters}
        </div>
        {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`text-left px-4 py-3 font-medium whitespace-nowrap ${c.className || ""}`}>
                  {c.sortable !== false ? (
                    <button onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-slate-900">
                      {c.header}
                      {sortKey === c.key && <span className="text-teal-700">{sortDir === "asc" ? "▲" : "▼"}</span>}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row) => (
              <tr key={rowKey(row)} className="border-t border-slate-100 hover:bg-slate-50/70">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-slate-700 align-middle ${c.className || ""}`}>
                    {c.render ? c.render(row) : String(row[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <p className="font-medium text-slate-800">{emptyTitle}</p>
                  <p className="text-sm text-slate-500 mt-1">{emptyDescription}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-600">
        <span className="whitespace-nowrap">
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1}>
            <ChevronLeft size={14} />
          </Button>
          <span className="whitespace-nowrap">Page {safePage} / {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages}>
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}
