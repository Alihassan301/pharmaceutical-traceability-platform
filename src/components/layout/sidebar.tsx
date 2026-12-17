"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { NAV_ITEMS, APP_NAME } from "@/constants";
import { useEffect } from "react";
import { LayoutDashboard, Package, Boxes, QrCode, Layers, Truck, FileSignature, ThermometerSnowflake, AlertTriangle, ShieldAlert, OctagonAlert, BadgeCheck, ScanEye, Building2, MapPinned, ScrollText, ChartColumn, Users, Settings, ChevronLeft, ChevronRight, X } from "lucide-react";

const icons: Record<string, any> = { LayoutDashboard, Package, Boxes, QrCode, Layers, Truck, FileSignature, ThermometerSnowflake, AlertTriangle, ShieldAlert, OctagonAlert, BadgeCheck, ScanEye, Building2, MapPinned, ScrollText, ChartColumn, Users, Settings };

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const mobileOpen = useUIStore((s) => s.mobileSidebarOpen);
  const toggle = useUIStore((s) => s.toggleSidebar);
  const setMobile = useUIStore((s) => s.setMobileSidebarOpen);
  const items = NAV_ITEMS.filter((item) => item.roles === "all" || !user || (item.roles as readonly string[]).includes(user.role));

  // Lock body scroll + close on Escape while the mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.classList.add("scroll-locked");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobile(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("scroll-locked");
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, setMobile]);

  // Rendered as a function so the mobile drawer can always render expanded,
  // independent of the desktop collapse state. `withSafeArea` insets the panel
  // for notched devices (the drawer covers the full viewport incl. safe areas).
  const renderNav = (isCollapsed: boolean, withSafeArea = false) => (
    <div
      className={cn(
        "flex h-full flex-col bg-[#0b2a4a] text-slate-100 border-r border-slate-800",
        isCollapsed ? "w-[72px]" : "w-64"
      )}
      style={withSafeArea ? { paddingTop: "var(--safe-top)", paddingBottom: "var(--safe-bottom)" } : undefined}
    >
      <div className={cn(
        "h-16 flex items-center gap-2 px-3 border-b border-white/10 shrink-0",
        isCollapsed ? "justify-center" : "justify-between"
      )}>
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden min-w-0">
            <div className="h-9 w-9 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-200 font-bold shrink-0">PT</div>
            <div className="min-w-0">
              <div className="font-semibold text-white truncate">{APP_NAME}</div>
              <div className="text-[10px] text-slate-300 truncate">Traceability Platform</div>
            </div>
          </Link>
        )}
        <button
          onClick={toggle}
          className="hidden lg:inline-flex p-1.5 rounded hover:bg-white/10 text-slate-300 transition-colors shrink-0"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button
          onClick={() => setMobile(false)}
          className="lg:hidden p-1.5 rounded hover:bg-white/10 text-slate-300 transition-colors shrink-0"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2 space-y-0.5">
        {items.map((item) => {
          const Icon = icons[item.icon] || LayoutDashboard;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobile(false)}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-teal-600/20 text-teal-200 border border-teal-500/30 shadow-[inset_0_0_0_1px_rgba(20,184,166,0.1)]"
                  : "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
              )}
            >
              <Icon size={18} className={cn("shrink-0", active && "text-teal-300")} />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {active && !isCollapsed && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-400 shrink-0" aria-hidden />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        {!isCollapsed ? (
          <div className="rounded-lg bg-white/5 p-3">
            <p className="text-xs text-slate-300">Signed in as</p>
            <p className="text-sm font-medium text-white truncate">{user?.name || "Demo User"}</p>
            <p className="text-[11px] text-teal-200 truncate">{user?.role?.replace(/_/g, " ") || "demo"}</p>
          </div>
        ) : (
          <div
            className="mx-auto h-8 w-8 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-semibold"
            title={user?.name || "Demo User"}
          >
            {(user?.name || "DU").split(" ").map((p) => p[0]).slice(0, 2).join("")}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (respects the collapse state) */}
      <aside className="hidden lg:flex lg:shrink-0">{renderNav(collapsed)}</aside>

      {/* Mobile/tablet drawer: always mounted so it can animate */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-50",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          className={cn(
            "absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMobile(false)}
        />
        {/* Drawer panel */}
        <div
          className={cn(
            "relative z-10 h-full transition-transform duration-300 ease-out will-change-transform",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {renderNav(false, true)}
        </div>
      </div>
    </>
  );
}
