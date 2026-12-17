"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Input, Label } from "@/components/common/input";
import { toast } from "sonner";
export default function ResetPasswordPage() {
  const [pw, setPw] = useState(""); const [confirm, setConfirm] = useState(""); const [err, setErr] = useState(""); const [done, setDone] = useState(false);
  return (
    <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <p className="text-sm font-medium text-teal-700 mb-1">PharmaTrace Platform</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Set new password</h1>
        <p className="text-sm text-slate-500 mb-6">Choose a strong password for your account.</p>
        {done ? <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">Password updated (demo). <Link href="/login" className="text-teal-700 underline ml-1">Sign in</Link></div> : (
          <form onSubmit={(e)=>{e.preventDefault(); setErr(""); if(pw.length<8) return setErr("Password must be at least 8 characters."); if(pw!==confirm) return setErr("Passwords do not match."); setDone(true); toast.success("Password reset (demo).");}} className="space-y-4">
            {err && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
            <div><Label>New password</Label><Input type="password" className="mt-1" value={pw} onChange={e=>setPw(e.target.value)} /></div>
            <div><Label>Confirm password</Label><Input type="password" className="mt-1" value={confirm} onChange={e=>setConfirm(e.target.value)} /></div>
            <Button type="submit" className="w-full">Update password</Button>
          </form>
        )}
      </div>
    </div>
  );
}
