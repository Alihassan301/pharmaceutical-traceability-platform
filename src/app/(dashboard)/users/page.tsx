"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/common/page";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { Input, Select } from "@/components/common/input";
import { ROLE_LABELS } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

const roles = Object.keys(ROLE_LABELS);

export default function UsersPage() {
  const users = useDb((s) => s.users);
  const facilities = useDb((s) => s.facilities);
  const addUser = useDb((s) => s.addUser);
  const current = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", role:"pharmacy", orgName:"", facilityId:"", status:"active" });
  const canManage = current?.role === "system_admin";
  const filtered = users;
  const submit = () => {
    if (!canManage) return toast.error("Only System Admin can create users in this demo.");
    if (!form.name || !form.email) return toast.error("Name and email are required.");
    const fac = facilities.find(f=>f.id===form.facilityId);
    addUser({
      name: form.name,
      email: form.email,
      role: form.role as any,
      organizationId: fac?.organizationId || fac?.orgId || "org-demo",
      organizationName: form.orgName || fac?.organizationName || fac?.orgName || "Demo Org",
      orgId: fac?.organizationId || fac?.orgId || "org-demo",
      orgName: form.orgName || fac?.organizationName || fac?.orgName || "Demo Org",
      facilityId: fac?.id,
      facilityName: fac?.name,
      status: form.status as any,
    });
    toast.success("User created (demo local record)."); setOpen(false); setForm({ name:"", email:"", role:"pharmacy", orgName:"", facilityId:"", status:"active" });
  };
  return (
    <div>
      <PageHeader title="User & Role Management" description="Manage platform users and role assignments." action={canManage ? <Button onClick={()=>setOpen(true)}>Add user</Button> : undefined} />
      {!canManage && <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">Read-only view. Sign in as a System Admin to add/edit users in demo mode.</div>}
      <DataTable data={filtered} searchPlaceholder="Search name, email, role, org..." searchKeys={["name","email","role","organizationName","orgName","facilityName","status"]}
        columns={[
          { key:"name", header:"Name", render:(r:any)=><Link href={`/users/${r.id}`} className="font-medium text-teal-700 hover:underline">{r.name}</Link> },
          { key:"email", header:"Email" },
          { key:"role", header:"Role", render:(r:any)=>ROLE_LABELS[r.role] || r.role },
          { key:"organizationName", header:"Organization", render:(r:any)=>r.organizationName || r.orgName || "—" },
          { key:"facilityName", header:"Facility", render:(r:any)=>r.facilityName || "—" },
          { key:"status", header:"Status", render:(r:any)=><Badge status={r.status} /> },
          { key:"createdAt", header:"Created", render:(r:any)=>formatDateTime(r.createdAt) },
        ]} />
      <Modal open={open} onClose={()=>setOpen(false)} title="Add user (demo)" footer={<><Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={submit}>Create user</Button></>}>
        <div className="space-y-4">
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Full name</label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Email</label><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Role</label><Select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>{roles.map(r=><option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Facility</label><Select value={form.facilityId} onChange={e=>setForm({...form,facilityId:e.target.value})}><option value="">None</option>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></div>
          <div><label className="text-sm font-medium text-slate-700 block mb-1">Organization name</label><Input value={form.orgName} onChange={e=>setForm({...form,orgName:e.target.value})} placeholder="Optional (defaults to facility org)" /></div>
          <p className="text-xs text-slate-500">Demo-only local record. No credentials/passwords are stored; real user management belongs to backend identity service.</p>
        </div>
      </Modal>
    </div>
  );
}
