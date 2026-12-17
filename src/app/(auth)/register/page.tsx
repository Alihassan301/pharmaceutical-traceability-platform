"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Input, Label, Select } from "@/components/common/input";
import { toast } from "sonner";

export default function RegisterPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", organization:"", role:"manufacturer", password:"", confirm:"" });
  const [err, setErr] = useState("");
  const set = (k:string,v:string)=>setForm(f=>({...f,[k]:v}));
  const submit = (e:React.FormEvent) => { e.preventDefault(); setErr(""); if(!form.name||!form.email||!form.organization||!form.password) return setErr("All fields are required."); if(form.password.length < 8) return setErr("Password must be at least 8 characters."); if(form.password !== form.confirm) return setErr("Passwords do not match."); setSubmitted(true); toast.success("Access request submitted (demo)."); };
  return (
    <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-6"><div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
      <p className="text-sm font-medium text-teal-700 mb-1">PharmaTrace Platform</p><h1 className="text-2xl font-bold text-slate-900 mb-1">Request access</h1><p className="text-sm text-slate-500 mb-6">Registration is subject to organization and administrator approval.</p>
      {submitted ? (<div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">Your access request has been recorded for demo purposes. In production, an administrator would review and provision your account.<div className="mt-4"><Link href="/login" className="text-teal-700 font-medium hover:underline">Return to sign in</Link></div></div>) : (
        <form onSubmit={submit} className="space-y-4">
          {err && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
          <div><Label>Full name</Label><Input className="mt-1" value={form.name} onChange={e=>set("name",e.target.value)} /></div>
          <div><Label>Work email</Label><Input type="email" className="mt-1" value={form.email} onChange={e=>set("email",e.target.value)} /></div>
          <div><Label>Organization</Label><Input className="mt-1" value={form.organization} onChange={e=>set("organization",e.target.value)} /></div>
          <div><Label>Requested role</Label><Select className="mt-1" value={form.role} onChange={e=>set("role",e.target.value)}><option value="manufacturer">Manufacturer</option><option value="distributor">Distributor</option><option value="pharmacy">Pharmacy</option><option value="logistics_operator">Logistics Operator</option><option value="qa_officer">Quality Assurance Officer</option><option value="regulatory_auditor">Regulatory Auditor</option></Select></div>
          <div><Label>Password</Label><Input type="password" className="mt-1" value={form.password} onChange={e=>set("password",e.target.value)} /></div>
          <div><Label>Confirm password</Label><Input type="password" className="mt-1" value={form.confirm} onChange={e=>set("confirm",e.target.value)} /></div>
          <Button type="submit" className="w-full">Submit request</Button>
        </form>
      )}
      <p className="mt-4 text-sm text-slate-500">Already have an account? <Link href="/login" className="text-teal-700 hover:underline">Sign in</Link></p>
    </div></div>
  );
}
