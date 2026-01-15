"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import NoticeModal from "./NoticeModal";

export default function AdminNoticesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/notices");
      setRows(data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (payload) => {
    await api.post("/notices", payload); // payload.attachment is Cloudinary asset from frontend
    await load();
  };
  const update = async (id, payload) => {
    await api.put(`/notices/${id}`, payload);
    await load();
  };
  const remove = async (id) => {
    if (!confirm("Delete notice?")) return;
    await api.delete(`/notices/${id}`);
    await load();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bu-600">Notices</h1>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="rounded-md bg-bu-600 text-white px-4 py-2">
          Add Notice
        </button>
      </div>

      {err && <div className="mt-3 text-red-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50 text-left text-sm">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3">Attachment</th>
              <th className="px-4 py-3 w-44">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={4}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={4}>No notices</td></tr>
            ) : rows.map((r) => (
              <tr key={r._id} className="border-t">
                <td className="px-4 py-3">{r.title}</td>
                <td className="px-4 py-3">{r.published ? "Yes" : "No"}</td>
                <td className="px-4 py-3">
                  {r.attachment?.kind === "image" ? (
                    <a className="text-bu-600 underline" href={r.attachment?.secureUrl || r.attachment?.url} target="_blank">View Image</a>
                  ) : r.attachment?.kind === "pdf" ? (
                    <a className="text-bu-600 underline" href={r.attachment?.secureUrl || r.attachment?.url} target="_blank">Open PDF</a>
                  ) : <span className="text-slate-500">—</span>}
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => { setEditing(r); setModalOpen(true); }} className="rounded-md border px-3 py-1.5 text-sm">Edit</button>
                  <button onClick={() => remove(r._id)} className="rounded-md bg-red-600 text-white px-3 py-1.5 text-sm">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NoticeModal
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
