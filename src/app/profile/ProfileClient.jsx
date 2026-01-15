"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function ProfileClient() {
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser?.bind?.(null)); // optional if your store exposes setUser
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: "",
    roll: "",
    regNo: "",
    session: "",
    semester: 1,
    phone: "",
    cgpas: [], // array of numbers for previous semesters
  });

  const [photo, setPhoto] = useState(null);   // {secureUrl,...}
  const [preview, setPreview] = useState(null);

  // Re-fetch session user (cookie-based) and profile on mount
  useEffect(() => {
    (async () => {
      try {
        // If your backend exposes /auth/me, uncomment next line and keep it:
        // const me = await api.get("/auth/me"); if (setUser && me?.data) setUser(me.data);

        const { data } = await api.get("/me"); // your existing endpoint
        if (setUser && data) setUser(data);    // keep global auth store in sync (optional)

        setForm({
          name: data.name || "",
          roll: data.roll || "",
          regNo: data.regNo || "",
          session: data.session || "",
          semester: data.semester || 1,
          phone: data.phone || "",
          cgpas: Array.isArray(data.cgpas) ? data.cgpas : [],
        });
        setPhoto(data.photo || null);
      } catch {
        // not logged-in or failed to fetch; UI will show empty form
      } finally {
        setLoading(false);
      }
    })();
  }, [setUser]);

  // Ensure cgpas length = semester-1
  useEffect(() => {
    setForm((f) => {
      const s = Number(f.semester) || 1;
      const need = Math.max(0, s - 1);
      let next = f.cgpas.slice(0, need);
      while (next.length < need) next.push("");
      return { ...f, cgpas: next };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.semester]);

  const handleChange = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleCgpaChange = (idx, val) => {
    setForm((f) => {
      const next = [...f.cgpas];
      next[idx] = val;
      return { ...f, cgpas: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cgpasNums = (form.cgpas || []).map((x) => (x === "" ? 0 : Number(x)));
      await api.put("/me", {
        name: form.name,
        roll: form.roll,
        regNo: form.regNo,
        session: form.session,
        semester: Number(form.semester),
        phone: form.phone,
        cgpas: cgpasNums,
      });
      alert("Profile updated");
    } catch (e) {
      const msg = e?.response?.data?.message || "Update failed";
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const onPickFile = async (evt) => {
    const file = evt.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);

    const fd = new FormData();
    fd.append("file", file);

    try {
      const { data } = await api.post("/me/avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPhoto(data.photo);
      alert("Photo uploaded");
    } catch (e) {
      const msg = e?.response?.data?.message || "Photo upload failed";
      alert(msg);
      setPreview(null);
    }
  };

  const previousSemesters = useMemo(() => {
    const s = Number(form.semester) || 1;
    return Array.from({ length: Math.max(0, s - 1) }, (_, i) => i + 1);
  }, [form.semester]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <p>Loading profile…</p>
      </div>
    );
  }

  return (
    <>
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0">
          <Image
            src="/admission.jpg"
            alt="Profile"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-white">
          <h1 className="text-3xl md:text-4xl font-extrabold">Edit Profile</h1>
          <p className="text-white/90 mt-2">
            Your User ID: <span className="font-semibold">{user?.userCode ?? "—"}</span>
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="py-10 bg-white">
        <form
          onSubmit={handleSubmit}
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8"
        >
          {/* Left: avatar */}
          <div className="md:col-span-1">
            <div className="rounded-2xl border border-bu-200/60 p-6 bg-bu-50/40">
              <div className="w-36 h-36 mx-auto rounded-full overflow-hidden ring-4 ring-bu-200 bg-white">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                ) : photo?.secureUrl ? (
                  <Image
                    src={photo.secureUrl}
                    alt="Avatar"
                    width={256}
                    height={256}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-slate-500 text-sm">
                    No Photo
                  </div>
                )}
              </div>
              <label className="mt-4 block">
                <span className="text-sm font-medium text-bu-600">Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onPickFile}
                  className="mt-2 block w-full text-sm file:mr-3 file:rounded-md file:border file:px-3 file:py-1.5 file:bg-white file:border-bu-200 file:text-bu-600 hover:file:bg-bu-50"
                />
              </label>

              <div className="mt-6 text-sm text-slate-600">
                <div><span className="font-medium">Email:</span> {user?.email}</div>
                <div><span className="font-medium">User Code:</span> {user?.userCode ?? "—"}</div>
                <div><span className="font-medium">Status:</span> {user?.approved ? "Approved" : "Pending"}</div>
              </div>
            </div>
          </div>

          {/* Right: fields */}
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-2xl border border-bu-200/60 p-6 bg-white shadow-soft">
              <div className="grid md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Full Name</span>
                  <input
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Phone</span>
                  <input
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Roll</span>
                  <input
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.roll}
                    onChange={(e) => handleChange("roll", e.target.value)}
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Registration No.</span>
                  <input
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.regNo}
                    onChange={(e) => handleChange("regNo", e.target.value)}
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Session</span>
                  <input
                    placeholder="e.g. 2021-22"
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.session}
                    onChange={(e) => handleChange("session", e.target.value)}
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Current Semester</span>
                  <input
                    type="number"
                    min={1}
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={form.semester}
                    onChange={(e) => handleChange("semester", e.target.value)}
                    required
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-bu-200/60 p-6 bg-white shadow-soft">
              <h3 className="text-lg font-semibold text-bu-600">CGPA (Previous Semesters)</h3>
              <p className="text-sm text-slate-600">
                Enter CGPA for each completed semester. Current semester is excluded.
              </p>

              <div className="mt-4 grid md:grid-cols-3 gap-4">
                {previousSemesters.length === 0 && (
                  <div className="text-sm text-slate-500">No previous semesters yet.</div>
                )}
                {previousSemesters.map((n, idx) => (
                  <label key={n} className="block">
                    <span className="text-sm font-medium text-slate-700">Semester {n}</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      placeholder="e.g. 3.50"
                      className="mt-1 w-full rounded-md border px-3 py-2"
                      value={form.cgpas[idx] ?? ""}
                      onChange={(e) => handleCgpaChange(idx, e.target.value)}
                      required
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-bu-600 text-white font-semibold px-5 py-2 hover:opacity-95 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
