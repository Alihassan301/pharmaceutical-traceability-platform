"use client";
import Link from "next/link";
export default function UnauthorizedPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md text-center bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
        <p className="text-amber-700 font-semibold mb-2">403</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Access denied</h1>
        <p className="text-slate-600 mb-6">Your account does not have permission to access this resource. If you believe this is an error, contact your system administrator.</p>
        <div className="flex gap-2 justify-center">
          <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-teal-700 text-white">Dashboard</Link>
          <Link href="/login" className="px-4 py-2 rounded-lg border border-slate-300">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
