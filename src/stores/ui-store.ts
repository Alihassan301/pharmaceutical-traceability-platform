"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  demoMode: boolean;
  facilityFilter: string; // "all" or facilityId
  dateRange: { from?: string; to?: string };
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setMobileSidebarOpen: (v: boolean) => void;
  setDemoMode: (v: boolean) => void;
  setFacilityFilter: (v: string) => void;
  setDateRange: (r: { from?: string; to?: string }) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      demoMode: (process.env.NEXT_PUBLIC_DATA_MODE || "mock") === "mock",
      facilityFilter: "all",
      dateRange: {},
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      setMobileSidebarOpen: (v) => set({ mobileSidebarOpen: v }),
      setDemoMode: (v) => set({ demoMode: v }),
      setFacilityFilter: (v) => set({ facilityFilter: v }),
      setDateRange: (r) => set({ dateRange: r }),
    }),
    { name: "pharmatrace-ui" }
  )
);
