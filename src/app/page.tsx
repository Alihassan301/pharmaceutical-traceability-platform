import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-[linear-gradient(135deg,#0b2a4a_0%,#123a63_45%,#0f766e_100%)] text-white p-6">
      <div className="max-w-3xl w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-10 shadow-2xl">
        <p className="text-teal-200 font-medium tracking-wide mb-3">PharmaTrace Platform</p>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">Pharmaceutical Supply Chain Traceability & Cold-Chain Monitoring</h1>
        <p className="text-slate-100/90 text-lg mb-8 max-w-2xl">Track serialized medicine packs, monitor custody transfers, protect cold-chain integrity, and respond to recalls with a secure, audit-ready enterprise platform.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className="px-5 py-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold">Sign in to platform</Link>
          <Link href="/dashboard" className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30 font-semibold">Open dashboard (demo)</Link>
        </div>
        <p className="mt-6 text-sm text-slate-200/80">Demo mode uses synthetic pharmaceutical data when backend APIs are unavailable.</p>
      </div>
    </main>
  );
}
