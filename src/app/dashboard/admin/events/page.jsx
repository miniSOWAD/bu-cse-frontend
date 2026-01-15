"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

/* ---------- helpers ---------- */
const pad = (n) => `${n}`.padStart(2, "0");
const isoToDateInput = (iso) => (iso ? (() => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;})() : "");
const isoToTimeInput = (iso) => (iso ? (() => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`;})() : "");
const combineDateTime = (dateStr, timeStr) => new Date(`${dateStr}T${timeStr}`).toISOString();
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day:"2-digit", month:"short", year:"numeric" }) : "—");
const fmtTime = (iso) => (iso ? new Date(iso).toLocaleTimeString(undefined, { hour:"2-digit", minute:"2-digit" }) : "—");

/* ===================== Modal ===================== */
function EventModal({ open, onClose, initial, onSave }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  // single date + single time
  const [date, setDate] = useState(""); // YYYY-MM-DD
  const [time, setTime] = useState(""); // HH:mm

  const [file, setFile] = useState(null);
  const [cover, setCover] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title || "");
    setDescription(initial?.description || "");
    setLocation(initial?.location || "");
    setDate(isoToDateInput(initial?.startsAt));
    setTime(isoToTimeInput(initial?.startsAt));
    setFile(null);
    setCover(initial?.cover || null);
    setPreviewUrl(initial?.cover?.secureUrl || initial?.cover?.url || "");
    setUploading(false);
    setProgress(0);
    setErr("");
  }, [open, initial]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!open) return null;

  const doUpload = async () => {
    if (!file) return;
    setErr("");
    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await uploadUnsignedToCloudinary(file, (p) => setProgress(p));
      setCover(uploaded);
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    if (!title || !date || !time) {
      setErr("Title, date, and time are required.");
      return;
    }
    const startsAtISO = combineDateTime(date, time);
    const endsAtISO = startsAtISO; // backend requires endsAt; set same

    onSave({
      title,
      description,
      location,
      startsAt: startsAtISO,
      endsAt: endsAtISO,
      cover: cover || null,
      prevPublicId: initial?.cover?.publicId || null,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-soft">
        <div className="p-4 border-b">
          <div className="text-lg font-semibold">{initial ? "Edit Event" : "New Event"}</div>
        </div>

        <div className="p-4 grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input className="mt-1 w-full rounded-md border px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium">Description</label>
              <textarea className="mt-1 w-full rounded-md border px-3 py-2 min-h-[110px]" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium">Date</label>
              <input type="date" className="mt-1 w-full rounded-md border px-3 py-2" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium">Time</label>
              <input type="time" className="mt-1 w-full rounded-md border px-3 py-2" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm font-medium">Location</label>
              <input className="mt-1 w-full rounded-md border px-3 py-2" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            {err && <div className="text-sm text-red-600">{err}</div>}
          </div>

          {/* Cover uploader */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Event cover (image)</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full rounded-md border px-3 py-2" />
            <button type="button" disabled={!file || uploading} onClick={doUpload} className="rounded-md bg-bu-600 text-white px-4 py-2 disabled:opacity-60">
              {uploading ? `Uploading… ${progress}%` : "Upload to Cloudinary"}
            </button>

            {(cover?.secureUrl || cover?.url || previewUrl) && (
              <div className="rounded-lg border p-2">
                <Image src={cover?.secureUrl || cover?.url || previewUrl} alt="Cover preview" width={480} height={270} className="w-full h-auto object-contain" />
                {cover?.publicId && <div className="mt-1 text-xs text-slate-600 break-all">{cover.publicId}</div>}
              </div>
            )}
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

/* ===================== Page ===================== */
export default function AdminEventsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/events");
      setRows(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (payload) => { await api.post("/events", payload); await load(); };
  const update = async (id, payload) => { await api.put(`/events/${id}`, payload); await load(); };

  // SweetAlert2 confirm + feedback
  const remove = async (id) => {
    const Swal = (await import("sweetalert2")).default;
    const res = await Swal.fire({
      title: "Delete event?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626", // tailwind red-600
      reverseButtons: true,
    });
    if (!res.isConfirmed) return;

    try {
      await api.delete(`/events/${id}`);
      await load();
      Swal.fire({
        title: "Deleted!",
        text: "The event has been removed.",
        icon: "success",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (e) {
      Swal.fire({
        title: "Error",
        text: e?.response?.data?.message || "Failed to delete the event.",
        icon: "error",
      });
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bu-600">Events</h1>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="rounded-md bg-bu-600 text-white px-4 py-2">
          Add Event
        </button>
      </div>

      {err && <div className="mt-3 text-red-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Cover</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3 w-44">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>No events</td></tr>
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t align-top">
                <td className="px-4 py-3">
                  {r.cover?.secureUrl || r.cover?.url ? (
                    <div className="relative h-16 w-28 overflow-hidden rounded-md border bg-slate-50">
                      <Image src={r.cover.secureUrl || r.cover.url} alt={r.title} fill className="object-cover" />
                    </div>
                  ) : <span className="text-slate-400 text-sm">—</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold">{r.title}</div>
                  {r.description ? <div className="text-xs text-slate-600 line-clamp-2 max-w-[36ch]">{r.description}</div> : null}
                </td>
                <td className="px-4 py-3 text-sm">{fmtDate(r.startsAt)}</td>
                <td className="px-4 py-3 text-sm">{fmtTime(r.startsAt)}</td>
                <td className="px-4 py-3 text-sm">{r.location || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(r); setModalOpen(true); }} className="rounded-md border px-3 py-1.5 text-sm">
                      Edit
                    </button>
                    <button onClick={() => remove(r._id)} className="rounded-md bg-red-600 text-white px-3 py-1.5 text-sm">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EventModal
        open={modalOpen}
        initial={editing}
        onClose={() => setModalOpen(false)}
        onSave={async (payload) => {
          if (editing) await update(editing._id, payload);
          else await create(payload);
          setModalOpen(false);
        }}
      />
    </div>
  );
}
