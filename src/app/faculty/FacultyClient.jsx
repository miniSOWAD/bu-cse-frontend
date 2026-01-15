// src/app/faculty/FacultyClient.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";

export default function FacultyClient() {
  const [faculty, setFaculty] = useState([]);
  const [staff, setStaff] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [pf, ps] = await Promise.all([
          api.get("/people?category=faculty"),
          api.get("/people?category=staff"),
        ]);
        setFaculty(Array.isArray(pf.data) ? pf.data : []);
        setStaff(Array.isArray(ps.data) ? ps.data : []);
        setErr("");
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load properly");
      }
    })();
  }, []);

  const Count = ({ n }) => (
    <span className="text-sm text-slate-600">{n > 0 ? `${n} people` : "—"}</span>
  );

  const EmptyGrid = ({ label }) => (
    <div className="col-span-full">
      <div className="flex flex-col items-center justify-center py-10 text-slate-500">
        <svg width="56" height="56" viewBox="0 0 24 24" className="opacity-70">
          <path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v11a4 4 0 0 0 4 4h9a5 5 0 0 0 5-5V5a2 2 0 0 0-2-2m0 13a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V5h14zM8 7h8v2H8zm0 4h6v2H8z"/>
        </svg>
        <div className="mt-2 font-medium">There’s nothing here</div>
        <div className="text-sm">No {label} found.</div>
      </div>
    </div>
  );

  return (
    <>
      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0">
          {/* Make sure /public/img/club.jpg exists. If not, change the src. */}
          <Image
            src="/club.jpg"
            alt="Faculty & Staff"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-white">
          <nav className="text-sm mb-4" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-white/80">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-white">Faculty &amp; Staff</li>
            </ol>
          </nav>

          <h1 className="text-4xl md:text-5xl font-extrabold">Faculty &amp; Staff</h1>
          <p className="mt-3 max-w-2xl text-white/90">
            Meet the people who teach, mentor, and keep our department running.
          </p>
        </div>
      </section>

      <main>
        {/* Error banner (non-blocking; page still renders) */}
        {err && (
          <div className="bg-rose-50 text-rose-700 border border-rose-200 rounded-md mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
            {err}
          </div>
        )}

        {/* FACULTY */}
        <section className="py-14 bg-white" aria-labelledby="faculty-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <h2 id="faculty-heading" className="text-3xl font-extrabold text-bu-600">Faculty</h2>
              <Count n={faculty.length} />
            </div>

            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {faculty.length === 0 ? (
                <EmptyGrid label="faculty" />
              ) : faculty.map((p) => (
                <article key={p._id} className="rounded-xl border border-bu-200/60 p-6 hover:shadow-soft transition bg-white">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-28 h-28 relative">
                      <Image
                        src={p.photoUrl || "/chairman.jpg"} // fallback image in /public/img
                        alt={p.name}
                        fill
                        className="rounded-full object-cover ring-4 ring-bu-200"
                        sizes="112px"
                      />
                    </div>
                    <h3 className="mt-4 font-semibold text-bu-600">{p.name}</h3>
                    <p className="text-sm text-slate-600">{p.designation || "Faculty"}</p>
                    {p.bio && (
                      <p className="mt-2 text-xs text-slate-500 line-clamp-3">{p.bio}</p>
                    )}
                    <div className="mt-4 flex justify-center gap-3 text-bu-600">
                      {p.email && (
                        <a href={`mailto:${p.email}`} className="hover:underline text-sm">Email</a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* STAFF */}
        <section className="py-14 bg-bu-50" aria-labelledby="staff-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <h2 id="staff-heading" className="text-3xl font-extrabold text-bu-600">Staff</h2>
              <Count n={staff.length} />
            </div>

            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {staff.length === 0 ? (
                <EmptyGrid label="staff" />
              ) : staff.map((p) => (
                <article key={p._id} className="rounded-xl border border-bu-200/60 p-6 hover:shadow-soft transition bg-white">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-24 h-24 relative">
                      <Image
                        src={p.photoUrl || "/farjana.jpg"} // fallback image in /public/img
                        alt={p.name}
                        fill
                        className="rounded-full object-cover ring-4 ring-bu-200"
                        sizes="96px"
                      />
                    </div>
                    <h3 className="mt-4 font-semibold text-bu-600">{p.name}</h3>
                    <p className="text-sm text-slate-600">{p.designation || "Staff"}</p>
                    {p.bio && (
                      <p className="mt-2 text-xs text-slate-500 line-clamp-3">{p.bio}</p>
                    )}
                    <div className="mt-2 text-xs text-slate-600">
                      {p.email ? <a href={`mailto:${p.email}`} className="hover:underline">{p.email}</a> : "—"}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
