import Link from "next/link";
export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-md text-center">
        <p className="text-teal-700 font-semibold mb-2">404</p>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Page not found</h1>
        <p className="text-slate-600 mb-6">The page you requested does not exist or may have been moved.</p>
        <Link href="/dashboard" className="inline-flex px-4 py-2 rounded-lg bg-teal-700 text-white hover:bg-teal-800">Go to dashboard</Link>
      </div>
    </div>
  );
}
