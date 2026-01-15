"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { FiEye, FiEyeOff } from "react-icons/fi";

const roles = ["teacher", "staff", "student", "cr"];
const roleRouteMap = { teacher: "teacher", staff: "staff", student: "student", cr: "cr" };

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);

  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr(""); setOk(""); setLoading(true);
    try {
      await api.post("/auth/register", { name, email, password, role });
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      router.push(`/dashboard/${roleRouteMap[data.user.role]}`);
    } catch (e) {
      setErr(e?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  // Reusable glassy input styles
  const inputGlass =
    "mt-1 w-full rounded-md border border-white/30 bg-white/10 backdrop-blur-md " +
    "text-white placeholder:text-white/70 caret-white " +
    "px-3 py-2 focus:outline-none focus:ring-2 focus:ring-bu-200/60 focus:border-white/60 " +
    "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]";

  return (
    <div className="relative min-h-[70vh]">
      {/* Background image + overlay */}
      <div className="fixed inset-0 -z-10">
        <Image
          src="/admission.jpg"  // your background image
          alt="Barishal University campus"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-br from-bu-600/20 via-transparent to-bu-400/20" />
      </div>

      {/* Centered content */}
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        {/* Glass card */}
        <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-soft">
          <div className="p-6 sm:p-8 text-white">
            <h1 className="text-2xl font-bold">Register</h1>
            <p className="mt-1 text-sm text-white/80">Create an account for BU CSE.</p>

            {err ? (
              <div className="mt-4 rounded-md border border-red-400/40 bg-red-600/20 px-3 py-2 text-sm text-red-100">
                {err}
              </div>
            ) : null}
            {ok ? (
              <div className="mt-4 rounded-md border border-emerald-400/40 bg-emerald-600/20 px-3 py-2 text-sm text-emerald-100">
                {ok}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-white">Full name</label>
                <input
                  type="text"
                  required
                  className={inputGlass}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white">Role</label>
                <select
                  className={`${inputGlass} bg-white/10`}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {roles.map((r) => (
                    <option key={r} value={r} className="text-slate-900">
                      {r.toUpperCase()}
                    </option>
                  ))}
                </select>
               
              </div>

              <div>
                <label className="block text-sm font-medium text-white">Email</label>
                <input
                  type="email"
                  required
                  className={inputGlass}
                  placeholder="you@bu.ac.bd"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white">Password</label>
                <div className="mt-1 relative">
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    className={`${inputGlass} pr-24`}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute inset-y-0 right-0 my-1 mr-1 rounded-md bg-white/10 px-3 text-sm font-semibold text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full rounded-md bg-bu-600 text-white font-semibold py-2 hover:opacity-95 disabled:opacity-60"
              >
                {loading ? "Registering..." : "Register"}
              </button>
            </form>

            <div className="mt-4 text-sm text-white/80">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-bu-200 hover:text-white underline underline-offset-4">
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
