"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

const LEVELS = [
  { key: "undergraduate", label: "Undergraduate" },
  { key: "postgraduate", label: "Postgraduate" },
  { key: "all", label: "All" },
];
const LevelLabel = ({ v }) => LEVELS.find((x) => x.key === v)?.label || v;

/* ========== Modal ========== */
function AdmissionModal({ open, onClose, initial, onSave }) {
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("undergraduate");
  const [session, setSession] = useState("");       // e.g. "Spring 2026"
  const [noticeDate, setNoticeDate] = useState(""); // yyyy-mm-dd
  const [issuedBy, setIssuedBy] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [asset, setAsset] = useState(null); // Cloudinary PDF asset
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || "");
    setLevel(initial?.level || "undergraduate");
    setSession(initial?.session || "");
    setNoticeDate(initial?.noticeDate ? new Date(initial.noticeDate).toISOString().slice(0, 10) : "");
    setIssuedBy(initial?.issuedBy || "");
    setDescription(initial?.description || "");
    setFile(null);
    setAsset(initial?.file || null);
    setUploading(false);
    setErr("");
  }, [open, initial]);

  if (!open) return null;

  const ensurePdf = (a) => {
    if (a?.kind !== "pdf") throw new Error("Please upload a PDF file.");
  };

  const doUpload = async () => {
    if (!file) return;
    setErr("");
    setUploading(true);
    try {
      const up = await uploadUnsignedToCloudinary(file); // returns { url, secureUrl, publicId, format, resourceType, bytes, originalFilename, kind:'pdf' }
      ensurePdf(up);
      setAsset(up);
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (!title || !level || !session || !noticeDate || !issuedBy) {
      setErr("Title, level, session, notice date and issuer are required.");
      return;
    }
    if (!asset) {
      setErr("Please upload the notice PDF.");
      return;
    }
    try { ensurePdf(asset); } catch (e) { setErr(e.message); return; }

    onSave({
      title,
      level,
      session,
      noticeDate: new Date(noticeDate).toISOString(),
      issuedBy,
      description,
      file: asset,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">{initial ? "Edit Admission Notice" : "Add Admission Notice"}</div>
        </div>

        <div className="p-4 grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Level</label>
              <select
                className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {LEVELS.filter(l => l.key !== "all").map((l) => (
                  <option key={l.key} value={l.key}>{l.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Admission Session</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                placeholder="e.g. Spring 2026"
                value={session}
                onChange={(e) => setSession(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Notice Date</label>
              <input
                type="date"
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={noticeDate}
                onChange={(e) => setNoticeDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Issued By</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                placeholder="Registrar, Dept. of CSE"
                value={issuedBy}
                onChange={(e) => setIssuedBy(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Short Description (optional)</label>
              <textarea
                className="mt-1 w-full rounded-md border px-3 py-2 min-h-[90px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {err && <div className="text-sm text-rose-600">{err}</div>}
          </div>

          {/* PDF uploader */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Upload Notice (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full rounded-md border px-3 py-2"
            />
            <button
              type="button"
              disabled={!file || uploading}
              onClick={doUpload}
              className="rounded-md bg-bu-600 text-white px-4 py-2 disabled:opacity-60"
            >
              {uploading ? "Uploading…" : "Upload to Cloudinary"}
            </button>

            {asset ? (
              <div className="rounded-lg border p-2 text-sm">
                <div className="font-semibold">PDF attached</div>
                <a href={asset.secureUrl || asset.url} target="_blank" className="text-bu-600 underline">
                  Open PDF
                </a>
                {asset.publicId && (
                  <div className="mt-1 text-xs text-slate-600 break-all">{asset.publicId}</div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-4 border-t text-right">
          <button onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
          <button onClick={handleSave} className="ml-2 px-4 py-2 rounded-md bg-bu-600 text-white">Save</button>
        </div>
      </div>
    </div>
  );
}

/* ========== Page ========== */
export default function AdminAdmissionsPage() {
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState("undergraduate");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async (t = tab) => {
    setLoading(true);
    try {
      const q = t === "all" ? "" : `?level=${encodeURIComponent(t)}`;
      const { data } = await api.get(`/admissions${q}`);
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      setErr(e?.response?.data?.message || "failed to load properly");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load("undergraduate"); setTab("undergraduate"); }, []);
  useEffect(() => { load(tab); }, [tab]);

  const ask = async (opts) => (await import("sweetalert2")).default.fire(opts);

  const create = async (payload) => {
    try {
      await api.post("/admissions", payload);
      await load(tab);
      await ask({ title: "Saved", icon: "success", timer: 900, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Create failed";
      setErr(msg);
      await ask({ title: "Error", text: msg, icon: "error" });
      throw e;
    }
  };

  const update = async (id, payload) => {
    try {
      await api.put(`/admissions/${id}`, payload);
      await load(tab);
      await ask({ title: "Updated", icon: "success", timer: 800, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Update failed";
      setErr(msg);
      await ask({ title: "Error", text: msg, icon: "error" });
      throw e;
    }
  };

  const remove = async (id) => {
    const res = await ask({
      title: "Delete admission notice?",
      text: "This will remove it from the site (Cloudinary file remains).",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/admissions/${id}`);
      await load(tab);
      await ask({ title: "Deleted", icon: "success", timer: 900, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Delete failed";
      setErr(msg);
      await ask({ title: "Error", text: msg, icon: "error" });
    }
  };

  const EmptyState = () => (
    <tr>
      <td colSpan={6} className="px-4 py-10">
        <div className="flex flex-col items-center justify-center text-slate-500">
          <svg width="56" height="56" viewBox="0 0 24 24" className="opacity-70">
            <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7v3.5l-1.7 3.4c-.3.7.2 1.6 1 1.6H8v2a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2h3.7c.8 0 1.3-.9 1-1.6L19 12.5V9a7 7 0 0 0-7-7m3 18h-6v-2h6v2M6 9a6 6 0 1 1 12 0v3.8l1.3 2.6H4.7L6 12.8V9Z"/>
          </svg>
          <div className="mt-2 font-medium">There’s nothing here</div>
          <div className="text-sm">No items in this level.</div>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-bu-600">Admissions</h1>
        <div className="flex gap-2">
          {LEVELS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3 py-1.5 text-sm border ${
                tab === t.key ? "bg-bu-600 text-white border-bu-600" : "bg-white hover:bg-bu-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="rounded-md bg-bu-600 text-white px-4 py-2"
        >
          Add Notice
        </button>
      </div>

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Title & Description</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">Session</th>
              <th className="px-4 py-3">Notice Date</th>
              <th className="px-4 py-3">Issued By</th>
              <th className="px-4 py-3 w-56">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <EmptyState />
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t align-top">
                <td className="px-4 py-3">
                  <div className="font-semibold">{r.title}</div>
                  {r.description && (
                    <div className="text-xs text-slate-600 line-clamp-2 max-w-[52ch]">{r.description}</div>
                  )}
                  {r.file?.url || r.file?.secureUrl ? (
                    <a
                      href={r.file.secureUrl || r.file.url}
                      target="_blank"
                      className="text-bu-600 underline text-xs mt-1 inline-block"
                    >
                      Open PDF
                    </a>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-sm"><LevelLabel v={r.level} /></td>
                <td className="px-4 py-3 text-sm">{r.session}</td>
                <td className="px-4 py-3 text-sm">{new Date(r.noticeDate).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-sm">{r.issuedBy}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => { setEditing(r); setModalOpen(true); }}
                      className="rounded-md border px-3 py-1.5 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        const Swal = (await import("sweetalert2")).default;
                        const res = await Swal.fire({
                          title: "Delete notice?",
                          text: "This removes it from the site (Cloudinary file remains).",
                          icon: "warning",
                          showCancelButton: true,
                          confirmButtonText: "Delete",
                          cancelButtonText: "Cancel",
                          confirmButtonColor: "#dc2626",
                        });
                        if (!res.isConfirmed) return;
                        try {
                          await api.delete(`/admissions/${r._id}`);
                          await load(tab);
                          Swal.fire({ title: "Deleted", icon: "success", timer: 900, showConfirmButton: false });
                        } catch (e) {
                          const msg = e?.response?.data?.message || e.message || "Delete failed";
                          setErr(msg);
                          Swal.fire({ title: "Error", text: msg, icon: "error" });
                        }
                      }}
                      className="rounded-md bg-red-600 text-white px-3 py-1.5 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdmissionModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          try {
            if (editing) await update(editing._id, payload);
            else await create(payload);
            setModalOpen(false);
          } catch {
            /* surfaced via SweetAlert */
          }
        }}
      />
    </div>
  );
}
