"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select } from "@/components/common/input";

export default function FacilitiesPage() {
  const facilities = useDb((s) => s.facilities);
  const [type, setType] = useState("all");
  const filtered = useMemo(() => facilities.filter((f) => type === "all" || f.type === type), [facilities, type]);
  return (
    <div>
      <PageHeader title="Facility Management" description="Manage manufacturers, distributors, pharmacies, warehouses, and logistics hubs." action={<Link href="/facilities/new"><Button>Add facility</Button></Link>} />
      <DataTable data={filtered} searchPlaceholder="Search facility, org, city..." searchKeys={["name","orgName","type","city","country","address","status"]}
        filters={<Select value={type} onChange={e=>setType(e.target.value)} className="sm:w-48"><option value="all">All types</option>{["manufacturer","distributor","pharmacy","warehouse","hospital","logistics_hub"].map(t=><option key={t} value={t}>{t.replace(/_/g," ")}</option>)}</Select>}
        columns={[
          { key:"name", header:"Facility", render:(r:any)=><Link href={`/facilities/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.name}</Link> },
          { key:"type", header:"Type", render:(r:any)=><span className="capitalize">{r.type.replace(/_/g," ")}</span> },
          { key:"orgName", header:"Organization" },
          { key:"city", header:"Location", render:(r:any)=>`${r.city}, ${r.country}` },
          { key:"licenseNumber", header:"License" },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
        ]} />
    </div>
  );
}
