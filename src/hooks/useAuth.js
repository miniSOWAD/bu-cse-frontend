"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { api } from "@/lib/api";

export const useAuth = create(
  persist(
    (set, get) => ({
      user: null,              // { id, name, role }
      isLoading: false,        // fetching /auth/me
      isReady: false,          // finished initial hydrate check

      setUser: (user) => set({ user }),

      logout: () => {
        try { localStorage.removeItem("token"); } catch {}
        set({ user: null });
      },

      // Call this on app start (client) to populate user from token
      hydrateFromToken: async () => {
        if (typeof window === "undefined") return;      // only client
        if (get().isReady) return;                      // run once

        const token = localStorage.getItem("token");
        if (!token) return set({ isReady: true });

        try {
          set({ isLoading: true });
          const { data } = await api.get("/auth/me");   // uses token via axios interceptor
          set({ user: data.user || null, isReady: true, isLoading: false });
        } catch (e) {
          // token invalid/expired -> clear it
          try { localStorage.removeItem("token"); } catch {}
          set({ user: null, isReady: true, isLoading: false });
        }
      },
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => localStorage),
      // only persist the user object; flags are runtime-only
      partialize: (state) => ({ user: state.user }),
    }
  )
);
