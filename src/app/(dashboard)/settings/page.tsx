"use client";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { PageHeader, Field } from "@/components/common/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/card";
import { Input, Select } from "@/components/common/input";
import { Button } from "@/components/common/button";
import { Badge } from "@/components/common/badge";
import { ROLE_LABELS } from "@/constants";
import { isMockMode } from "@/lib/api/mode";
import { toast } from "sonner";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const demoMode = useUIStore((s) => s.demoMode);
  const setDemoMode = useUIStore((s) => s.setDemoMode);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const save = () => { if (!user) return toast.error("Sign in to update profile."); login({ ...user, name: name || user.name, phone }); toast.success("Profile updated (demo local session only)."); };
  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader title="Settings" description="Manage your profile, view system configuration, and understand demo/API mode behavior." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2"><CardHeader><CardTitle>Profile</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full name"><Input value={name} onChange={e=>setName(e.target.value)} /></Field>
            <Field label="Email"><Input value={user?.email || ""} disabled /></Field>
            <Field label="Phone"><Input value={phone} onChange={e=>setPhone(e.target.value)} /></Field>
            <Field label="Role"><Input value={user ? ROLE_LABELS[user.role] : "Not signed in"} disabled /></Field>
            <Field label="Organization"><Input value={user?.organizationName || "—"} disabled /></Field>
            <Field label="Facility"><Input value={user?.facilityName || "—"} disabled /></Field>
          </div>
          <div className="flex gap-2"><Button onClick={save}>Save profile</Button></div>
          <p className="text-xs text-slate-500">Demo-only: profile is stored in local browser state (non-sensitive). Production auth should use backend httpOnly sessions.</p>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>System / Demo Mode</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
          <div className="flex items-center justify-between"><span className="text-slate-600">Data mode</span><Badge status={isMockMode() ? "warning" : "active"} label={isMockMode() ? "Mock data" : "API mode"} /></div>
          <div className="flex items-center justify-between"><span className="text-slate-600">Demo indicator</span><button onClick={()=>setDemoMode(!demoMode)} className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${demoMode?"bg-amber-50 border-amber-200 text-amber-800":"bg-slate-50 border-slate-200 text-slate-700"}`}>{demoMode ? "Shown" : "Hidden"}</button></div>
          <div><p className="text-slate-600">API base URL</p><p className="font-mono text-xs mt-1 break-all text-slate-900">{process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api"}</p></div>
          <div><p className="text-slate-600">Confirmed API contracts</p><ul className="mt-2 space-y-1 text-xs font-mono text-slate-800"><li>POST /api/batches</li><li>POST /api/aggregations</li><li>POST /api/shipments/{'{id}'}/transfer</li><li>POST /api/verify</li><li>POST /api/recalls</li><li>GET /api/recalls/{'{id}'}/affected</li></ul></div>
          <p className="text-xs text-slate-500">Other endpoints are marked as pending backend confirmation in the service layer.</p>
        </CardContent></Card>
      </div>
    </div>
  );
}
