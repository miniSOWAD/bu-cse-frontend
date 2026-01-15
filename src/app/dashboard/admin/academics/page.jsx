"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

const CATS = [
  { key: "calendar", label: "Academic Calendar" },
  { key: "routine", label: "Class Routine" },
  { key: "form", label: "Forms" },
  { key: "undergraduate", label: "Undergraduate Studies" },
  { key: "graduate", label: "Graduate Studies" },
  { key: "all", label: "All" },
];

const CatLabel = ({ c }) => CATS.find((x) => x.key === c)?.label || c;

function DocModal({ open, onClose, initial, onSave }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("calendar");
  const [description, setDescription] = useState("");
  const [year, setYear] = useState("");
  const [file, setFile] = useState(null);
  const [asset, setAsset] = useState(null); // cloudinary asset (must be pdf)
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || "");
    setCategory(initial?.category || "calendar");
    setDescription(initial?.description || "");
    setYear(initial?.year || "");
    setFile(null);
    setAsset(initial?.file || null);
    setUploading(false);
    setErr("");
  }, [open, initial]);

  if (!open) return null;

  const ensurePdf = (asset) => {
    // our uploader sets kind using the selected file's MIME
    // The API requires file.kind === "pdf"
    if (asset?.kind !== "pdf") {
      throw new Error("Please upload a PDF file.");
    }
  };

  const doUpload = async () => {
    if (!file) return;
    setErr(""); setUploading(true);
    try {
      const up = await uploadUnsignedToCloudinary(file);
      ensurePdf(up);
      setAsset(up);
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    // validate before sending to API
    if (!title || !category) {
      setErr("Title and category are required.");
      return;
    }
    if (!asset) {
      setErr("Please upload the PDF first.");
      return;
    }
    try {
      ensurePdf(asset);
    } catch (e) {
      setErr(e.message);
      return;
    }

    onSave({
      title,
      category,
      description,
      year: year ? Number(year) : undefined,
      file: asset, // { url, secureUrl, publicId, format: 'pdf', resourceType, bytes, originalFilename, kind: 'pdf' }
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">{initial ? "Edit Document" : "Add Document"}</div>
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
              <label className="block text-sm font-medium">Category</label>
              <select
                className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATS.filter(c => c.key !== "all").map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Year (optional)</label>
              <input
                type="number"
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2025"
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Description (optional)</label>
              <textarea
                className="mt-1 w-full rounded-md border px-3 py-2 min-h-[100px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {err && <div className="text-sm text-rose-600">{err}</div>}
          </div>

          {/* PDF uploader */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Upload PDF</label>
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

export default function AdminAcademicsPage() {
  const [rows, setRows] = useState([]);
  const [cat, setCat] = useState("calendar");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async (c = cat) => {
    setLoading(true);
    try {
      const q = c === "all" ? "" : `?category=${encodeURIComponent(c)}`;
      const { data } = await api.get(`/academics${q}`);
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      const msg = e?.response?.data?.message || "failed to load properly";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load("calendar"); setCat("calendar"); }, []);
  useEffect(() => { load(cat); }, [cat]);

  const ask = async (opts) => (await import("sweetalert2")).default.fire(opts);

  const create = async (payload) => {
    try {
      // Optional: log what you’re sending to verify structure
      // console.log("create payload", payload);
      await api.post("/academics", payload);
      await load(cat);
      await ask({ title: "Saved", icon: "success", timer: 1000, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Create failed";
      setErr(msg);
      await ask({ title: "Error", text: msg, icon: "error" });
      throw e; // keep throwing if parent wants to handle
    }
  };

  const update = async (id, payload) => {
    try {
      await api.put(`/academics/${id}`, payload);
      await load(cat);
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
      title: "Delete document?",
      text: "This will remove it from the site (Cloudinary file remains).",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/academics/${id}`);
      await load(cat);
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
            <path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v11a4 4 0 0 0 4 4h9a5 5 0 0 0 5-5V5a2 2 0 0 0-2-2m0 13a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V5h14zM8 7h8v2H8zm0 4h6v2H8z"/>
          </svg>
          <div className="mt-2 font-medium">There’s nothing here</div>
          <div className="text-sm">No items in this category.</div>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-bu-600">Academics</h1>
        <div className="flex gap-2">
          {CATS.map((t) => (
            <button
              key={t.key}
              onClick={() => setCat(t.key)}
              className={`rounded-full px-3 py-1.5 text-sm border ${
                cat === t.key ? "bg-bu-600 text-white border-bu-600" : "bg-white hover:bg-bu-50"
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
          Add Document
        </button>
      </div>

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Added</th>
              <th className="px-4 py-3 w-56">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <EmptyState />
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t align-top">
                <td className="px-4 py-3">
                  <div className="font-semibold">{r.title}</div>
                  {r.description && <div className="text-xs text-slate-600 line-clamp-2 max-w-[48ch]">{r.description}</div>}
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
                <td className="px-4 py-3 text-sm"><CatLabel c={r.category} /></td>
                <td className="px-4 py-3 text-sm">{r.year || "—"}</td>
                <td className="px-4 py-3 text-sm">{new Date(r.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => { setEditing(r); setModalOpen(true); }}
                      className="rounded-md border px-3 py-1.5 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(r._id)}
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

      <DocModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          try {
            if (editing) await update(editing._id, payload);
            else await create(payload);
            setModalOpen(false);
          } catch {
            // already surfaced via SweetAlert; keep the modal open if you prefer
          }
        }}
      />
    </div>
  );
}
