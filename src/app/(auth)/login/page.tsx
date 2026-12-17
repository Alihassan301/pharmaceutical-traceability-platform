"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { users, facilities } from "@/mocks/data-core";
import { Button } from "@/components/common/button";
import { Input, Label, Select } from "@/components/common/input";
import { APP_NAME } from "@/constants";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("admin@pharmatrace.com");
  const [password, setPassword] = useState("demo1234");
  const [facilityId, setFacilityId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) { setError("Invalid credentials or account not found. Use a demo account below."); setLoading(false); return; }
    const selectedFacility = facilities.find(f => f.id === facilityId);
    login({ ...user, facilityId: selectedFacility?.id || user.facilityId, facilityName: selectedFacility?.name || user.facilityName });
    toast.success(`Welcome back, ${user.name}`);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-dvh bg-slate-50 flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[linear-gradient(160deg,#0b2a4a_0%,#123a63_50%,#0f766e_100%)] text-white p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-10"><div className="h-10 w-10 rounded-lg bg-teal-400/20 border border-teal-300/30 flex items-center justify-center font-bold text-teal-200">PT</div><span className="text-xl font-semibold">{APP_NAME}</span></div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Secure pharmaceutical traceability from plant to pharmacy.</h1>
          <p className="text-slate-200 text-lg max-w-md">Monitor serialized packs, custody transfers, cold-chain integrity, and recalls in one enterprise platform.</p>
        </div>
        <div className="space-y-3 text-sm text-slate-200">
          <div className="flex gap-2"><span className="text-teal-300">✓</span> End-to-end serialization and aggregation hierarchy</div>
          <div className="flex gap-2"><span className="text-teal-300">✓</span> Real-time cold-chain excursion visibility</div>
          <div className="flex gap-2"><span className="text-teal-300">✓</span> Tamper-evident audit ledger for regulators</div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <div className="mb-6"><p className="text-sm font-medium text-teal-700 mb-1">PharmaTrace Platform</p><h2 className="text-2xl font-bold text-slate-900">Sign in</h2><p className="text-sm text-slate-500 mt-1">Use your organization account to access the platform.</p></div>
            {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
            <form onSubmit={onSubmit} className="space-y-4">
              <div><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" /></div>
              <div><Label htmlFor="password">Password</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" /></div>
              <div><Label htmlFor="facility">Facility context (optional)</Label><Select id="facility" value={facilityId} onChange={(e) => setFacilityId(e.target.value)} className="mt-1"><option value="">Use default facility / organization</option>{facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</Select></div>
              <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2 text-slate-600"><input type="checkbox" className="rounded border-slate-300" defaultChecked /> Remember device</label><a href="/forgot-password" className="text-teal-700 hover:underline">Forgot password?</a></div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
            </form>
            <p className="mt-4 text-sm text-slate-500">Need an account? <a href="/register" className="text-teal-700 hover:underline">Request access</a></p>
          </div>
          <div className="mt-4 bg-slate-100 border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-600 mb-2">DEMO ACCOUNTS (password: any)</p>
            <div className="grid grid-cols-1 gap-1 text-xs text-slate-600">{users.slice(0,6).map(u => (<button key={u.id} type="button" onClick={() => { setEmail(u.email); setPassword("demo1234"); }} className="text-left hover:text-teal-700"><span className="font-medium text-slate-700">{u.role.replace(/_/g,' ')}:</span> {u.email}</button>))}</div>
            <p className="text-[11px] text-slate-500 mt-2">Demo mode uses synthetic data. Real auth should use backend httpOnly session.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
