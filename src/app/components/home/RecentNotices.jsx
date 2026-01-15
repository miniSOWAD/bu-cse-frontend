"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL; // e.g. http://localhost:5000/api

export default function RecentNotices() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch(`${API_BASE}/notices`, { cache: "no-store" });
        const data = await r.json();
        setRows(Array.isArray(data) ? data.slice(0, 4) : []);
      } catch (e) {
        setErr("Failed to load notices");
      }
    };
    load();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-bu-600">Recent Notices</h3>
        <Link href="/notice" className="text-bu-600 hover:underline">View all</Link>
      </div>

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        {rows.length === 0 ? (
          <div className="text-slate-600">No recent notices</div>
        ) : rows.map((n) => (
          <article key={n._id} className="rounded-xl border bg-white p-4 shadow-soft">
            <h4 className="font-semibold line-clamp-2">{n.title}</h4>
            {n.publishedAt && (
              <div className="mt-1 text-xs text-slate-500">
                {new Date(n.publishedAt).toLocaleDateString()}
              </div>
            )}
            <div className="mt-3">
              <Link href="/notice" className="text-bu-600 hover:underline text-sm">
                Read more
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
