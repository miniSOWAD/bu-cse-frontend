"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/app/components/admin/AdminSlider";
import { useAuth } from "@/hooks/useAuth";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const hydrate = useAuth((s) => s.hydrateFromToken);
  const isReady = useAuth((s) => s.isReady);

  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (isReady) {
      if (!user) router.replace("/login");
      else if (user.role !== "admin") router.replace(`/dashboard/${user.role || "student"}`);
    }
  }, [isReady, user, router]);

  if (!isReady || !user || user.role !== "admin") {
    return <div className="min-h-[60vh] grid place-items-center text-slate-500">Loading…</div>;
  }

  return (
    <div className="min-h-[100vh] grid md:grid-cols-[260px_1fr]">
      <AdminSidebar />
      <div className="border-t md:border-t-0 md:border-l bg-white">{children}</div>
    </div>
  );
}
