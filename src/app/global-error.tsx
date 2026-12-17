"use client";
import { useEffect } from "react";
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <html><body>
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md text-center">
          <p className="text-red-700 font-semibold mb-2">Something went wrong</p>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Unexpected error</h1>
          <p className="text-slate-600 mb-6">An error occurred while rendering this page. You can try again.</p>
          <button onClick={reset} className="px-4 py-2 rounded-lg bg-teal-700 text-white">Try again</button>
        </div>
      </div>
    </body></html>
  );
}
