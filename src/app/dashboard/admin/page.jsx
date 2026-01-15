"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/admin/stats");
        setStats(data);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load stats");
      }
    })();
  }, []);

  if (err) return <div className="p-6 text-red-600">{err}</div>;
  if (!stats) return <div className="p-6 text-slate-500">Loading…</div>;

  const cards = [
    { label: "Users", v: stats.users },
    { label: "Notices", v: stats.notices },
    { label: "Events", v: stats.events },
    { label: "Faculty & Staff", v: stats.people },
    { label: "Academics", v: stats.academics },
    { label: "Research", v: stats.research },
    { label: "Admissions", v: stats.admissions },
    { label: "Alumni", v: stats.alumni },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-bu-600">Overview</h1>
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-white p-4 shadow-soft">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="mt-2 text-3xl font-extrabold text-bu-600">{c.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
