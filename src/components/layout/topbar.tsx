"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Bell, Search, ChevronDown, Building2, HelpCircle, LogOut, User as UserIcon } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { useAuthStore } from "@/stores/auth-store";
import { facilities, notifications } from "@/mocks/data-core";
import { NAV_ITEMS } from "@/constants";
import { titleCase } from "@/lib/utils";
import { cn } from "@/lib/utils";

function getTitle(pathname: string) {
  const item = NAV_ITEMS.find((n) => n.href === pathname || (n.href !== "/dashboard" && pathname.startsWith(n.href + "/")));
  if (item) return item.label;
  const parts = pathname.split("/").filter(Boolean);
  return parts.length ? titleCase(parts[parts.length - 1]) : "Dashboard";
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const setMobile = useUIStore((s) => s.setMobileSidebarOpen);
  const facilityFilter = useUIStore((s) => s.facilityFilter);
  const setFacilityFilter = useUIStore((s) => s.setFacilityFilter);
  const demoMode = useUIStore((s) => s.demoMode);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const profileRef = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;
  const title = getTitle(pathname);
  const crumbs = pathname.split("/").filter(Boolean);

  // Close profile dropdown on outside click
  useEffect(() => {
    if (!profileOpen) return;
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setProfileOpen(false); };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    if (q.toLowerCase().startsWith("sn")) router.push(`/serialization?serial=${encodeURIComponent(q)}`);
    else if (q.toLowerCase().startsWith("shp")) router.push(`/shipments?q=${encodeURIComponent(q)}`);
    else if (q.toLowerCase().startsWith("bat")) router.push(`/batches?q=${encodeURIComponent(q)}`);
    else router.push(`/serialization?q=${encodeURIComponent(q)}`);
  };

  return (
    <header
      className="min-h-16 bg-white border-b border-slate-200 flex items-center justify-between gap-3 px-4 md:px-6 sticky top-0 z-30"
      style={{ paddingTop: "var(--safe-top)" }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors shrink-0"
          onClick={() => setMobile(true)}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <span className="shrink-0">PharmaTrace</span>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-2 min-w-0">
                <span className="shrink-0">/</span>
                <span className="capitalize truncate">{c.replace(/-/g, " ")}</span>
              </span>
            ))}
          </div>
          <h1 className="text-lg font-semibold text-slate-900 truncate">{title}</h1>
        </div>
        {demoMode && (
          <span className="hidden md:inline-flex ml-2 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium shrink-0">
            Demo data
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <form onSubmit={onSearch} className="hidden md:flex items-center relative w-full max-w-[14rem] lg:max-w-xs">
          <Search size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search serial, shipment, batch..."
            className="h-9 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          />
        </form>

        <div className="hidden xl:flex items-center gap-2 border border-slate-300 rounded-lg px-2 h-9 bg-white shrink-0">
          <Building2 size={15} className="text-slate-400 shrink-0" />
          <select
            value={facilityFilter}
            onChange={(e) => setFacilityFilter(e.target.value)}
            className="text-sm bg-transparent outline-none text-slate-700 max-w-[180px]"
          >
            <option value="all">All facilities</option>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        <Link
          href="/notifications"
          className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors shrink-0"
          aria-label="Notifications"
        >
          <Bell size={20} />
          {unread > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] leading-[18px] text-center">
              {unread}
            </span>
          )}
        </Link>

        <button
          className="hidden sm:inline-flex p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors shrink-0"
          aria-label="Help"
          onClick={() => router.push("/settings")}
        >
          <HelpCircle size={20} />
        </button>

        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
          >
            <div className="h-8 w-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-semibold shrink-0">
              {(user?.name || "DU").split(" ").map((p) => p[0]).slice(0, 2).join("")}
            </div>
            <div className="hidden md:block text-left min-w-0">
              <div className="text-sm font-medium text-slate-800 leading-tight truncate">{user?.name || "Demo User"}</div>
              <div className="text-[11px] text-slate-500 truncate">{user?.organizationName || "PharmaTrace"}</div>
            </div>
            <ChevronDown size={16} className="text-slate-400 shrink-0 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1rem)] bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-40">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-sm font-medium text-slate-900 truncate">{user?.name || "Demo User"}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email || "demo@pharmatrace.com"}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-slate-50 text-slate-700"
              >
                <UserIcon size={15} /> Profile & settings
              </Link>
              <button
                onClick={() => { logout(); setProfileOpen(false); router.push("/login"); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-red-50 text-red-700"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
