"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/common/button";
import { Input, Label } from "@/components/common/input";
export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  return (
    <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <p className="text-sm font-medium text-teal-700 mb-1">PharmaTrace Platform</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Reset password</h1>
        <p className="text-sm text-slate-500 mb-6">Enter your email and we'll send a reset link (demo).</p>
        {sent ? (
          <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">If an account exists for <strong>{email}</strong>, a password reset link has been sent. <div className="mt-3"><Link href="/reset-password" className="text-teal-700 underline">Open demo reset page</Link></div></div>
        ) : (
          <form onSubmit={(e)=>{e.preventDefault(); if(email) setSent(true);}} className="space-y-4">
            <div><Label>Email</Label><Input type="email" className="mt-1" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
            <Button type="submit" className="w-full">Send reset link</Button>
          </form>
        )}
        <p className="mt-4 text-sm text-slate-500"><Link href="/login" className="text-teal-700 hover:underline">Back to sign in</Link></p>
      </div>
    </div>
  );
}
