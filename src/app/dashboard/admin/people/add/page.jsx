import { useState } from "react";
import { api } from "@/lib/api";
import { uploadUnsignedToCloudinary } from "@/lib/cloudinaryClient";

export default function QuickAddFaculty() {
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setSaving(true);
    try {
      let photoUrl = "";
      if (photo) {
        const up = await uploadUnsignedToCloudinary(photo); // returns { url/secureUrl, ... }
        photoUrl = up.secureUrl || up.url;
      }
      await api.post("/people", {
        name,
        designation,
        email,
        photoUrl,
        category: "faculty",
      });
      // Done: visit /faculty to see it, and it will appear in RoomsModal's teacher dropdown
      setName(""); setDesignation(""); setEmail(""); setPhoto(null);
      alert("Faculty added");
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || "Failed to add faculty");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl border p-4 bg-white max-w-md">
      <div className="text-lg font-semibold mb-2">Add Faculty</div>
      {err && <div className="mb-2 text-rose-600 text-sm">{err}</div>}
      <label className="block text-sm font-medium">Name</label>
      <input className="mt-1 w-full border rounded-md px-3 py-2"
             value={name} onChange={(e)=>setName(e.target.value)} required />
      <label className="block text-sm font-medium mt-3">Designation</label>
      <input className="mt-1 w-full border rounded-md px-3 py-2"
             value={designation} onChange={(e)=>setDesignation(e.target.value)} required />
      <label className="block text-sm font-medium mt-3">Email (optional)</label>
      <input className="mt-1 w-full border rounded-md px-3 py-2"
             value={email} onChange={(e)=>setEmail(e.target.value)} />
      <label className="block text-sm font-medium mt-3">Photo (optional)</label>
      <input type="file" accept="image/*" onChange={(e)=>setPhoto(e.target.files?.[0]||null)} />
      <button disabled={saving}
              className="mt-4 w-full rounded-md bg-bu-600 text-white py-2 disabled:opacity-60">
        {saving ? "Saving…" : "Add Faculty"}
      </button>
    </form>
  );
}
