"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

const ROLES = ["admin", "teacher", "faculty", "staff", "student", "cr"];

export default function AdminUsersPage() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setErr("");
    try {
      // NOTE: admin list lives under /admin/users
      const { data } = await api.get("/admin/users");
      setRows(data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.email, r.role, r.status]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q))
    );
  }, [rows, query]);

  const changeRole = async (id, role) => {
    const prev = rows.slice();
    try {
      setRows((s) => s.map((r) => (r._id === id ? { ...r, role } : r)));
      await api.patch(`/admin/users/${id}/role`, { role });
    } catch {
      setRows(prev);
      alert("Failed to change role");
    }
  };

  const approveUser = async (id) => {
    const prev = rows.slice();
    try {
      setRows((s) => s.map((r) => (r._id === id ? { ...r, status: "approved" } : r)));
      await api.patch(`/admin/users/${id}/approve`);
    } catch {
      setRows(prev);
      alert("Failed to approve");
    }
  };

  const rejectUser = async (id) => {
    const reason = window.prompt("Enter rejection reason:");
    if (!reason) return;
    const prev = rows.slice();
    try {
      setRows((s) => s.map((r) => (r._id === id ? { ...r, status: "rejected", rejectionReason: reason } : r)));
      await api.patch(`/admin/users/${id}/reject`, { reason });
    } catch {
      setRows(prev);
      alert("Failed to reject");
    }
  };

  const removeUser = async (id) => {
    if (!confirm("Delete this user?")) return;
    const prev = rows.slice();
    try {
      setRows((s) => s.filter((r) => r._id !== id));
      await api.delete(`/admin/users/${id}`);
    } catch {
      setRows(prev);
      alert("Failed to delete");
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-bu-600">Users</h1>
        <input
          placeholder="Search name, email, role, status…"
          className="rounded-md border px-3 py-2 w-full max-w-xs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {err && <div className="mt-4 text-red-600">{err}</div>}

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border rounded-xl bg-white shadow-soft">
          <thead className="bg-bu-50">
            <tr className="text-left text-sm">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 w-[360px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td className="px-4 py-6 text-slate-500" colSpan={5}>No users</td></tr>
            ) : (
              filtered.map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="px-4 py-3">{u.name || "—"}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-md border px-2 py-1 bg-white"
                      value={u.role}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                    >
                      {ROLES.map((r) => <option key={r} value={r}>{r.toUpperCase()}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={
                      "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold " +
                      (u.status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : u.status === "rejected"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800")
                    }>
                      {u.status?.toUpperCase() || "PENDING"}
                    </span>
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => approveUser(u._id)}
                      className="rounded-md px-3 py-1.5 text-sm bg-emerald-600 text-white hover:opacity-90"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectUser(u._id)}
                      className="rounded-md px-3 py-1.5 text-sm bg-amber-600 text-white hover:opacity-90"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => removeUser(u._id)}
                      className="rounded-md px-3 py-1.5 text-sm bg-red-600 text-white hover:opacity-90"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
