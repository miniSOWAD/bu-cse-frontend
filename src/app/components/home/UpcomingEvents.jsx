"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function UpcomingEvents() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch(`${API_BASE}/events`, { cache: "no-store" });
        const data = await r.json();
        // soonest events first
        const sorted = Array.isArray(data)
          ? [...data].sort((a, b) => new Date(a.eventAt) - new Date(b.eventAt))
          : [];
        setRows(sorted.slice(0, 4));
      } catch (e) {
        setErr("Failed to load events");
      }
    };
    load();
  }, []);

  const when = (iso) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-bu-600">Upcoming Events</h3>
        <Link href="/events" className="text-bu-600 hover:underline">View all</Link>
      </div>

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        {rows.length === 0 ? (
          <div className="text-slate-600">No upcoming events</div>
        ) : rows.map((e) => (
          <article key={e._id} className="rounded-xl border bg-white p-4 shadow-soft flex gap-3">
            <div className="relative h-20 w-28 flex-shrink-0 rounded-md overflow-hidden bg-slate-100">
              {e.cover?.secureUrl || e.cover?.url ? (
                <Image
                  src={e.cover.secureUrl || e.cover.url}
                  alt={e.title}
                  fill
                  className="object-cover"
                />
              ) : null}
            </div>
            <div>
              <h4 className="font-semibold line-clamp-2">{e.title}</h4>
              <div className="mt-1 text-xs text-slate-500">{when(e.eventAt)}</div>
              {e.location && <div className="text-xs text-slate-600">{e.location}</div>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
