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

export default function ProductsPage() {
  const products = useDb((s) => s.products);
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => products.filter(p => status === "all" || p.status === status), [products, status]);
  return (
    <div>
      <PageHeader title="Product Management" description="Manage pharmaceutical products, storage requirements, and regulatory information." action={<Link href="/products/new"><Button><Plus size={16}/> Add product</Button></Link>} />
      <DataTable
        data={filtered}
        searchPlaceholder="Search products..."
        searchKeys={["id","name","genericName","brandName","manufacturer"]}
        filters={<Select value={status} onChange={e=>setStatus(e.target.value)} className="w-full sm:w-44"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="discontinued">Discontinued</option></Select>}
        columns={[
          { key: "id", header: "Product ID", render: (r) => <Link href={`/products/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.id}</Link> },
          { key: "name", header: "Product Name", render: (r) => <div><div className="font-medium text-slate-900">{r.name}</div><div className="text-xs text-slate-500">{r.genericName} • {r.brandName}</div></div> },
          { key: "manufacturer", header: "Manufacturer" },
          { key: "dosageForm", header: "Dosage / Strength", render: (r) => <span>{r.dosageForm} • {r.strength}</span> },
          { key: "storage", header: "Storage", render: (r) => <span>{r.storageMinC}°C to {r.storageMaxC}°C</span> },
          { key: "status", header: "Status", render: (r) => <Badge status={r.status} /> },
          { key: "updatedAt", header: "Updated", render: (r) => formatDate(r.updatedAt) },
        ]}
      />
    </div>
  );
}
