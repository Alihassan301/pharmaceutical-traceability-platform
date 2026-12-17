"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useDb } from "@/stores/db";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Input, Select } from "@/components/common/input";
import { ROLE_LABELS } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useDb((s) => s.users.find((u) => u.id === id));
  const facilities = useDb((s) => s.facilities);
  const updateUser = useDb((s) => s.updateUser);
  const current = useAuthStore((s) => s.user);
  const [form, setForm] = useState<any>(null);
  const canManage = current?.role === "system_admin";
  if (!user) return <div><PageHeader title="User not found" description="No user with this ID." action={<Link href="/users"><Button variant="outline">Back</Button></Link>} /></div>;
  const start = () => setForm({ ...user });
  const save = () => { if (!canManage) return toast.error("Only System Admin can edit users."); const fac = facilities.find(f=>f.id===form.facilityId); updateUser(user.id, { ...form, facilityName: fac?.name, orgName: form.orgName || fac?.orgName || user.orgName }); setForm(null); toast.success("User updated (demo)."); };
  return (
    <div className="space-y-6">
      <PageHeader title={user.name} description={user.email} action={<div className="flex gap-2">{canManage && <Button variant="outline" onClick={start}>Edit</Button>}<Link href="/users"><Button variant="outline">Back</Button></Link></div>} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Role</p><p className="font-semibold mt-1">{ROLE_LABELS[user.role]}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Status</p><div className="mt-2"><Badge status={user.status} /></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-slate-500">Created</p><p className="font-semibold mt-1">{formatDateTime(user.createdAt)}</p></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>User Details</CardTitle></CardHeader><CardContent>
        {!form ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">{([["Name",user.name],["Email",user.email],["Role",ROLE_LABELS[user.role]],["Organization",user.orgName],["Facility",user.facilityName || "—"],["Phone",user.phone || "—"],["Status",user.status]]).map(([k,v])=><div key={k as string}><p className="text-slate-500">{k}</p><p className="font-medium text-slate-900 mt-0.5">{v as string}</p></div>)}</div> :
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Name"><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></Field>
          <Field label="Email"><Input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></Field>
          <Field label="Role"><Select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>{Object.keys(ROLE_LABELS).map(r=><option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</Select></Field>
          <Field label="Status"><Select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="active">active</option><option value="inactive">inactive</option><option value="invited">invited</option></Select></Field>
          <Field label="Facility"><Select value={form.facilityId||""} onChange={e=>setForm({...form,facilityId:e.target.value})}><option value="">None</option>{facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</Select></Field>
          <Field label="Organization"><Input value={form.orgName} onChange={e=>setForm({...form,orgName:e.target.value})} /></Field>
          <div className="md:col-span-2 flex justify-end gap-2"><Button variant="outline" onClick={()=>setForm(null)}>Cancel</Button><Button onClick={save}>Save</Button></div>
        </div>}
      </CardContent></Card>
    </div>
  );
}
