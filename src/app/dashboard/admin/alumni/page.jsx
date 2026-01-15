"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";

const StatusPill = ({ s = "pending" }) => {
  const map = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
    rejected: "bg-rose-100 text-rose-800 border-rose-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${map[s] || ""}`}>
      {s?.toUpperCase()}
    </span>
  );
};

function DetailModal({ open, onClose, app }) {
  if (!open || !app) return null;

  const A = ({ label, children }) => (
    <div className="grid grid-cols-3 gap-2 py-1">
      <div className="text-slate-500 text-sm">{label}</div>
      <div className="col-span-2 text-sm break-words">{children || "—"}</div>
    </div>
  );

  const attachment = (att, label) =>
    att ? (
      <div className="rounded-lg border p-2">
        <div className="text-sm font-semibold mb-1">{label}</div>
        {att.kind === "image" ? (
          <div className="relative h-40 w-full overflow-hidden rounded-md bg-slate-50">
            <Image src={att.secureUrl || att.url} alt={label} fill className="object-contain" />
          </div>
        ) : (
          <a href={att.secureUrl || att.url} target="_blank" className="text-bu-600 underline text-sm">
            Open document
          </a>
        )}
        {att.publicId && <div className="mt-1 text-xs text-slate-500 break-all">{att.publicId}</div>}
      </div>
    ) : null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">Alumni Application</div>
          <StatusPill s={app.status} />
        </div>

        <div className="p-4 grid md:grid-cols-2 gap-6">
          <div>
            <A label="Full name">{app.fullName}</A>
            <A label="Email">{app.email}</A>
            <A label="Phone">{app.phone}</A>
            <A label="Program">{app.program}</A>
            <A label="Session">{app.session}</A>
            <A label="Student ID/Roll">{app.studentId}</A>
            <A label="Admission Year">{app.admissionYear}</A>
            <A label="Graduation Year">{app.graduationYear}</A>
            <A label="CGPA">{app.cgpa ?? "—"}</A>
            <A label="Current Position">{app.currentPosition}</A>
            <A label="Company/Org">{app.company}</A>
            <A label="LinkedIn">
              {app.linkedin ? (
                <a href={app.linkedin} target="_blank" className="text-bu-600 underline break-all">
                  {app.linkedin}
                </a>
              ) : (
                "—"
              )}
            </A>
            {!!app.note && <A label="Applicant Note">{app.note}</A>}
          </div>

          <div className="grid gap-3">
            {attachment(app.photo, "Photo")}
            {attachment(app.idCard, "ID Card")}
            {attachment(app.transcript, "Transcript")}
          </div>
        </div>

        <div className="p-4 border-t text-right">
          <button onClick={onClose} className="px-4 py-2 rounded-md border">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

const tabs = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function AdminAlumniPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [detail, setDetail] = useState(null);

  const load = async (s = status) => {
    setLoading(true);
    try {
      const q = s === "all" ? "" : `?status=${encodeURIComponent(s)}`;
      const { data } = await api.get(`/alumni-apps${q}`);
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch {
      setErr("Failed to load properly");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { load(status); }, [status]);

  const fmtDateTime = (iso) =>
    new Date(iso).toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });

  // simple "there's nothing" icon (open box)
  const NothingIcon = () => (
    <svg width="56" height="56" viewBox="0 0 24 24" className="text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 7l9-4 9 4-9 4-9-4z" />
      <path d="M3 7v6l9 4 9-4V7" />
      <path d="M12 11v6" />
    </svg>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-bu-600">Alumni Applications</h1>
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setStatus(t.key)}
              className={`rounded-full px-3 py-1.5 text-sm border ${
                status === t.key ? "bg-bu-600 text-white border-bu-600" : "bg-white hover:bg-bu-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {err && (
        <div className="mt-3 rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700">
          {err}
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Program / Session</th>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">CGPA</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="px-4 py-10" colSpan={6}>
                  {status === "pending" ? (
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <NothingIcon />
                      <div className="font-semibold">No pending requests</div>
                      <div className="text-sm">You&apos;re all caught up.</div>
                    </div>
                  ) : (
                    <div className="text-center text-slate-500">No applications</div>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r._id} className="border-t align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.fullName}</div>
                    <div className="text-xs text-slate-600 break-all">{r.email}</div>
                    <div className="text-xs text-slate-600">{r.phone || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div>{r.program || "—"}</div>
                    <div className="text-slate-500">{r.session || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">{r.studentId || "—"}</td>
                  <td className="px-4 py-3 text-sm">{fmtDateTime(r.createdAt)}</td>
                  <td className="px-4 py-3"><StatusPill s={r.status} /></td>
                  <td className="px-4 py-3 text-sm">{r.cgpa ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <DetailModal open={!!detail} onClose={() => setDetail(null)} app={detail} />
    </div>
  );
}
