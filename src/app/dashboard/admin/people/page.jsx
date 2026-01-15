"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

/* ------------ Add/Edit Modal ------------ */
function PersonModal({ open, onClose, initial, onSave }) {
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("faculty");
  const [bio, setBio] = useState("");
  const [file, setFile] = useState(null);
  const [photo, setPhoto] = useState(""); // photoUrl
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(initial?.name || "");
    setDesignation(initial?.designation || "");
    setEmail(initial?.email || "");
    setPhone(initial?.phone || "");
    setCategory(initial?.category || "faculty");
    setBio(initial?.bio || "");
    setPhoto(initial?.photoUrl || "");
    setFile(null);
    setUploading(false);
    setErr("");
  }, [open, initial]);

  if (!open) return null;

  const doUpload = async () => {
    if (!file) return;
    setErr(""); setUploading(true);
    try {
      const up = await uploadUnsignedToCloudinary(file); // { url, secureUrl, ... }
      const url = up.secureUrl || up.url;
      if (!url) throw new Error("Upload didn’t return a URL");
      setPhoto(url);
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (!name || !designation || !category) {
      setErr("Name, designation and category are required.");
      return;
    }
    onSave({
      name,
      designation,
      email,
      phone,
      bio,
      category,           // "faculty" | "staff"
      photoUrl: photo || "",
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="text-lg font-semibold">{initial ? "Edit Person" : "Add Person"}</div>
          <button onClick={onClose} className="rounded-md border px-3 py-1.5 text-sm">Close</button>
        </div>

        <div className="p-4 grid md:grid-cols-2 gap-6">
          {/* Left */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Full name</label>
              <input className="mt-1 w-full rounded-md border px-3 py-2"
                     value={name} onChange={(e)=>setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium">Designation</label>
              <input className="mt-1 w-full rounded-md border px-3 py-2"
                     value={designation} onChange={(e)=>setDesignation(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium">Category</label>
                <select className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                        value={category} onChange={(e)=>setCategory(e.target.value)}>
                  <option value="faculty">Faculty</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">Phone</label>
                <input className="mt-1 w-full rounded-md border px-3 py-2"
                       value={phone} onChange={(e)=>setPhone(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <input type="email" className="mt-1 w-full rounded-md border px-3 py-2"
                     value={email} onChange={(e)=>setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium">Bio (optional)</label>
              <textarea className="mt-1 w-full rounded-md border px-3 py-2 min-h-[100px]"
                        value={bio} onChange={(e)=>setBio(e.target.value)} />
            </div>
            {err && <div className="text-sm text-rose-600">{err}</div>}
          </div>

          {/* Right: photo */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Photo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e)=>setFile(e.target.files?.[0] || null)}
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

            {/* Preview */}
            {photo ? (
              <div className="rounded-lg border p-2">
                <div className="relative w-full aspect-[4/3] overflow-hidden rounded-md bg-slate-50">
                  <Image src={photo} alt="Photo" fill className="object-contain" />
                </div>
                <div className="mt-1 text-xs text-slate-600 break-all">{photo}</div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-4 border-t flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-md border">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 rounded-md bg-bu-600 text-white">Save</button>
        </div>
      </div>
    </div>
  );
}

/* ------------ Page ------------ */
const TABS = [
  { key: "faculty", label: "Faculty" },
  { key: "staff",   label: "Staff"   },
  { key: "all",     label: "All"     },
];

export default function AdminPeoplePage() {
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState("faculty");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const ask = async (opts) => (await import("sweetalert2")).default.fire(opts);

  const load = async (t = tab) => {
    setLoading(true);
    try {
      const q = t === "all" ? "" : `?category=${encodeURIComponent(t)}`;
      const { data } = await api.get(`/people${q}`);
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      setErr(e?.response?.data?.message || "failed to load properly");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load("faculty"); setTab("faculty"); }, []);
  useEffect(() => { load(tab); }, [tab]);

  const create = async (payload) => {
    try {
      await api.post("/people", payload); // {name, designation, email?, phone?, bio?, category, photoUrl?}
      await load(tab);
      await ask({ title: "Person added", icon: "success", timer: 900, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Create failed";
      setErr(msg);
      await ask({ title: "Error", text: msg, icon: "error" });
      throw e;
    }
  };

  const update = async (id, payload) => {
    try {
      await api.put(`/people/${id}`, payload);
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
      title: "Delete this person?",
      text: "This removes them from People (no Cloudinary deletion).",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/people/${id}`);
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
            <path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v11a4 4 0 0 0 4 4h9a5 5 0 0 0 5-5V5a2 2 0 0 0-2-2m0 13a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V5h14zM8 7h8v2H8zm0 4h6v2H8z"/>
          </svg>
          <div className="mt-2 font-medium">There’s nothing here</div>
          <div className="text-sm">No people in this view.</div>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-bu-600">People (Faculty & Staff)</h1>
        <div className="flex gap-2">
          {TABS.map((t) => (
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
          Add Person
        </button>
      </div>

      {err && <div className="mt-3 text-rose-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Photo</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3 w-48">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <EmptyState />
            ) : rows.map((p) => (
              <tr key={p._id} className="border-t align-top">
                <td className="px-4 py-3">
                  {p.photoUrl ? (
                    <div className="relative h-14 w-14 overflow-hidden rounded-full border bg-slate-50">
                      <Image src={p.photoUrl} alt={p.name} fill className="object-cover" />
                    </div>
                  ) : <span className="text-slate-400 text-sm">—</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold">{p.name}</div>
                  {p.bio && <div className="text-xs text-slate-600 line-clamp-2 max-w-[40ch]">{p.bio}</div>}
                </td>
                <td className="px-4 py-3 text-sm">{p.designation || "—"}</td>
                <td className="px-4 py-3 text-sm capitalize">{p.category || "—"}</td>
                <td className="px-4 py-3 text-sm">
                  <div>{p.email || "—"}</div>
                  <div className="text-slate-500">{p.phone || "—"}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => { setEditing(p); setModalOpen(true); }}
                      className="rounded-md border px-3 py-1.5 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(p._id)}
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

      <PersonModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          try {
            if (editing) await update(editing._id, payload);
            else await create(payload);
            setModalOpen(false);
          } catch {
            // errors already shown via SweetAlert
          }
        }}
      />
    </div>
  );
}
