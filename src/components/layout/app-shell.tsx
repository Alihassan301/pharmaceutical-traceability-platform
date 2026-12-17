"use client";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { useAuthStore } from "@/stores/auth-store";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    // allow demo exploration but nudge to login for protected areas
    if (!isAuthenticated && pathname !== "/login") {
      // keep soft redirect off for demo; show banner in pages instead
    }
  }, [ready, isAuthenticated, pathname, router]);

  return (
    <div className="min-h-dvh bg-[#f6f8fb] flex">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <main
          className="flex-1 p-4 md:p-6 min-w-0"
          style={{ paddingBottom: "calc(var(--safe-bottom) + 1.5rem)" }}
        >
          {!isAuthenticated && ready && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex items-center justify-between gap-3 flex-wrap">
              <span>You are viewing the platform in demo mode without an active session. Sign in to simulate role-based access.</span>
              <a href="/login" className="font-medium text-amber-900 underline whitespace-nowrap">Sign in</a>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
