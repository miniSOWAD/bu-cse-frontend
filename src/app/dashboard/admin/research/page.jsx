"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";

const StatusPill = ({ s = "pending" }) => {
  const map = {
    pending:  "bg-amber-100 text-amber-800 border-amber-200",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
    rejected: "bg-rose-100 text-rose-800 border-rose-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${map[s] || ""}`}>
      {s.toUpperCase()}
    </span>
  );
};

function DetailModal({ open, onClose, item }) {
  if (!open || !item) return null;

  const Row = ({ label, children }) => (
    <div className="grid grid-cols-3 gap-2 py-1">
      <div className="text-slate-500 text-sm">{label}</div>
      <div className="col-span-2 text-sm">{children || "—"}</div>
    </div>
  );

  const Att = ({ a, label }) => {
    if (!a) return null;
    if (a.kind === "image") {
      return (
        <div className="rounded-lg border p-2">
          <div className="text-sm font-semibold mb-1">{label}</div>
          <div className="relative h-40 w-full overflow-hidden rounded-md bg-slate-50">
            <Image src={a.secureUrl || a.url} alt={label} fill className="object-contain" />
          </div>
          {a.publicId && <div className="mt-1 text-xs text-slate-500 break-all">{a.publicId}</div>}
        </div>
      );
    }
    return (
      <div className="rounded-lg border p-2">
        <div className="text-sm font-semibold mb-1">{label}</div>
        <a href={a.secureUrl || a.url} target="_blank" className="text-bu-600 underline text-sm">Open PDF</a>
        {a.publicId && <div className="mt-1 text-xs text-slate-500 break-all">{a.publicId}</div>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">{item.title}</div>
          <StatusPill s={item.status} />
        </div>

        <div className="p-4 grid md:grid-cols-2 gap-6">
          <div>
            <Row label="Lead">{item.leadName}</Row>
            {item.abstract && <Row label="Abstract"><div className="whitespace-pre-wrap">{item.abstract}</div></Row>}
            {Array.isArray(item.teammates) && item.teammates.length > 0 && (
              <Row label="Team">
                <ul className="list-disc pl-4">
                  {item.teammates.map((m, i) => (
                    <li key={i} className="text-sm">{m.name}{m.email ? ` – ${m.email}` : ""}</li>
                  ))}
                </ul>
              </Row>
            )}
            <Row label="Submitted">{new Date(item.createdAt).toLocaleString()}</Row>
            {item.status === "rejected" && item.rejectionReason && (
              <Row label="Reason"><span className="text-rose-600">{item.rejectionReason}</span></Row>
            )}
          </div>

          <div className="grid gap-3">
            <Att a={item.photo} label="Lead Photo" />
            <Att a={item.report} label="Research Report" />
          </div>
        </div>

        <div className="p-4 border-t text-right">
          <button onClick={onClose} className="px-4 py-2 rounded-md border">Close</button>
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

export default function AdminResearchPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [detail, setDetail] = useState(null);

  const load = async (s = status) => {
    setLoading(true);
    try {
      const q = s === "all" ? "" : `?status=${encodeURIComponent(s)}`;
      const { data } = await api.get(`/research${q}`);
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      setErr("failed to load properly");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load("pending"); setStatus("pending"); }, []);
  useEffect(() => { load(status); }, [status]);

  const ask = async (opts) => (await import("sweetalert2")).default.fire(opts);

  const approve = async (id) => {
    const res = await ask({
      title: "Approve research?",
      text: "It will appear on the public Research page.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Approve",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#059669",
    });
    if (!res.isConfirmed) return;
    try {
      await api.put(`/research/${id}/approve`);
      await load();
      ask({ title: "Approved", icon: "success", timer: 1400, showConfirmButton: false });
    } catch {
      ask({ title: "Error", text: "failed to load properly", icon: "error" });
    }
  };

  const reject = async (id) => {
    const res = await ask({
      title: "Reject research?",
      input: "textarea",
      inputLabel: "Reason (optional)",
      showCancelButton: true,
      confirmButtonText: "Reject",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      icon: "warning",
    });
    if (!res.isConfirmed) return;
    try {
      await api.put(`/research/${id}/reject`, { reason: res.value || "" });
      await load();
      ask({ title: "Rejected", icon: "success", timer: 1200, showConfirmButton: false });
    } catch {
      ask({ title: "Error", text: "failed to load properly", icon: "error" });
    }
  };

  const EmptyState = () => (
    <tr>
      <td colSpan={6} className="px-4 py-10">
        <div className="flex flex-col items-center justify-center text-slate-500">
          {/* "there's nothing" icon */}
          <svg width="56" height="56" viewBox="0 0 24 24" className="opacity-70">
            <path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v11a4 4 0 0 0 4 4h9a5 5 0 0 0 5-5V5a2 2 0 0 0-2-2m0 13a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V5h14zM8 7h8v2H8zm0 4h6v2H8z"/>
          </svg>
          <div className="mt-2 font-medium">No pending requests</div>
          <div className="text-sm">There’s nothing to review right now.</div>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-bu-600">Research Approvals</h1>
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

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Lead / Team</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 w-56">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>Loading…</td></tr>
            ) : rows.length === 0 && status === "pending" ? (
              <EmptyState />
            ) : rows.length === 0 ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>No items</td></tr>
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t align-top">
                <td className="px-4 py-3">
                  <div className="font-semibold">{r.title}</div>
                  {r.abstract ? (
                    <div className="text-xs text-slate-600 line-clamp-2 max-w-[44ch]">{r.abstract}</div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium">{r.leadName}</div>
                  {Array.isArray(r.teammates) && r.teammates.length > 0 && (
                    <div className="text-slate-500">
                      {r.teammates.slice(0,2).map(t => t.name).join(", ")}
                      {r.teammates.length > 2 ? ` +${r.teammates.length-2} more` : ""}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-sm">{new Date(r.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3"><StatusPill s={r.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setDetail(r)}
                      className="rounded-md border px-3 py-1.5 text-sm"
                    >
                      View
                    </button>
                    {r.status === "pending" ? (
                      <>
                        <button
                          onClick={() => approve(r._id)}
                          className="rounded-md bg-emerald-600 text-white px-3 py-1.5 text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => reject(r._id)}
                          className="rounded-md bg-red-600 text-white px-3 py-1.5 text-sm"
                        >
                          Reject
                        </button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal open={!!detail} onClose={() => setDetail(null)} item={detail} />
    </div>
  );
}
