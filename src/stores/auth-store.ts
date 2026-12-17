"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Role } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  // NOTE: Real production auth should use httpOnly cookie sessions set by backend.
  // This demo stores only non-sensitive user profile for UI role gating.
  login: (user: User) => void;
  logout: () => void;
  hasRole: (roles?: Role[] | "all") => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      hasRole: (roles) => {
        const user = get().user;
        if (!roles || roles === "all") return true;
        if (!user) return false;
        return roles.includes(user.role);
      },
    }),
    { name: "pharmatrace-session", partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }) }
  )
);
