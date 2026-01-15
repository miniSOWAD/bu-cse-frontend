"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

const PURPOSES = [
  { value: "semester_fee", label: "Semester Fee" },
  { value: "admission_fee", label: "Admission Fee" },
  { value: "welfare_fee",  label: "Department Welfare Fee" },
  { value: "other",        label: "Others (Describe)" },
];

const METHODS = [
  { value: "mobile_banking", label: "Mobile Banking" },
  { value: "card",           label: "Credit/Debit Card" },
  { value: "other",          label: "Other Methods" },
];

export default function PaymentClient() {
  const user = useAuth((s) => s.user);
  const [purpose, setPurpose] = useState("semester_fee");
  const [otherDescription, setOtherDescription] = useState("");
  const [method, setMethod] = useState("mobile_banking");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const roll = user?.roll || "N/A";
  const semester = user?.semester || "N/A";

  const canSubmit = useMemo(() => {
    const amtOk = Number(amount) > 0;
    const purposeOk = purpose !== "other" || otherDescription.trim().length > 0;
    return amtOk && purposeOk && method;
  }, [purpose, otherDescription, amount, method]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      // Create SSLCommerz session -> get GatewayPageURL
      const { data } = await api.post("/payments/session", {
        purpose,
        otherDescription: purpose === "other" ? otherDescription.trim() : "",
        method,
        amount: Number(amount),
      });
      window.location.href = data?.gatewayUrl; // real SSLCommerz URL
    } catch (err) {
      alert(err?.response?.data?.message || "Could not initiate payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* HERO */}
      <section id="payment-hero" className="relative">
        <div className="absolute inset-0">
          <Image src="/privacy.jpg" alt="Payment" fill priority className="object-cover" />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">Payments</h1>
          <p className="mt-3 text-white/90 max-w-2xl mx-auto">
            Pay semester fees, admission fees, department welfare fees, or other payments securely.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="rounded-2xl border border-bu-200/60 bg-bu-50/40 p-6 shadow-soft">
            <h2 className="text-2xl font-extrabold text-bu-600">Make a Payment</h2>
            <p className="text-slate-700 mt-1">Your roll/semester are auto-filled from your profile.</p>

            <form onSubmit={onSubmit} className="mt-6 grid gap-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Roll</label>
                  <input value={roll} readOnly className="mt-1 w-full rounded-md border px-3 py-2 bg-slate-100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Semester</label>
                  <input value={semester} readOnly className="mt-1 w-full rounded-md border px-3 py-2 bg-slate-100" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Payment Type</label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                >
                  {PURPOSES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              {purpose === "other" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">Description (for Others)</label>
                  <textarea
                    rows={3}
                    value={otherDescription}
                    onChange={(e) => setOtherDescription(e.target.value)}
                    className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                    placeholder="Describe the payment purpose"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700">Payment Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                >
                  {METHODS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Amount (BDT)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2 bg-white"
                  placeholder="e.g. 3500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!canSubmit || submitting}
                  className="inline-flex items-center px-5 py-2 rounded-md bg-bu-600 text-white font-semibold hover:opacity-95 disabled:opacity-60"
                >
                  {submitting ? "Redirecting…" : "Proceed to Gateway"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
