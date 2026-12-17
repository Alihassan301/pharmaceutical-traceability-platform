"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select } from "@/components/common/input";
import { formatDate } from "@/lib/utils";
import { Plus } from "lucide-react";

export default function BatchesPage() {
  const batches = useDb((s) => s.batches);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => batches.filter((b) => status === "all" || b.status === status), [batches, status]);
  return (
    <div>
      <PageHeader title="Batch Management" description="Create and track production batches, expiry, and serialization status." action={<Link href="/batches/new"><Button><Plus size={16} /> Create batch</Button></Link>} />
      <DataTable data={filtered} searchPlaceholder="Search batches..." searchKeys={["id", "batchNumber", "productName", "manufacturer", "status"]}
        filters={<Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full sm:w-52"><option value="all">All statuses</option>{["created", "released", "in_transit", "partially_distributed", "distributed", "recalled", "expired", "quarantined"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</Select>}
        columns={[
          { key: "batchNumber", header: "Batch", render: (r: any) => <Link href={`/batches/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.batchNumber}</Link> },
          { key: "productName", header: "Product" },
          { key: "manufacturingDate", header: "Mfg Date", render: (r: any) => formatDate(r.manufacturingDate) },
          { key: "expiryDate", header: "Expiry", render: (r: any) => formatDate(r.expiryDate) },
          { key: "quantity", header: "Qty", render: (r: any) => r.quantity.toLocaleString() },
          { key: "status", header: "Status", render: (r: any) => <Badge status={r.status} /> },
        ]} />
    </div>
  );
}
