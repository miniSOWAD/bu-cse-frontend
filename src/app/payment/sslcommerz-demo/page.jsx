"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { api } from "@/lib/api";

export default function SSLCommerzDemoPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const tranId = sp.get("tranId") || "";
  const amount = sp.get("amount") || "";
  const purpose = sp.get("purpose") || "";
  const methodHint = sp.get("method") || ""; // optional

  const [submitting, setSubmitting] = useState(false);

  const title = useMemo(() => {
    return purpose
      .replace(/_/g, " ")
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }, [purpose]);

  const finish = async (status) => {
    setSubmitting(true);
    try {
      await api.post("/payments/complete", { tranId, status });
      router.push(`/payment/result?status=${status}&tranId=${tranId}`);
    } catch (e) {
      alert(e?.response?.data?.message || "Could not finalize payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[70vh] bg-bu-50 py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="rounded-2xl border border-bu-200/60 bg-white shadow-soft overflow-hidden">
          {/* Header (mock brand) */}
          <div className="relative h-28 bg-gradient-to-r from-amber-400 to-amber-200">
            <div className="absolute inset-0 bg-amber-600/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-black/80 font-extrabold text-xl tracking-wide">
                SSLCommerz (Demo)
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-600">Merchant</div>
                <div className="font-semibold text-slate-800">
                  Barishal University CSE
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-600">Amount</div>
                <div className="font-semibold text-slate-800">BDT {amount}</div>
              </div>
            </div>

            <div className="rounded-lg border border-bu-200/60 bg-bu-50/40 p-4">
              <div className="text-sm text-slate-600">Purpose</div>
              <div className="font-medium text-slate-800">{title}</div>
              <div className="mt-1 text-xs text-slate-500">TranID: {tranId}</div>
            </div>

            <div>
              <div className="text-sm font-medium text-slate-700">Payment Method</div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
                <label className="flex items-center gap-2 rounded-md border px-3 py-2 bg-white">
                  <input type="radio" name="m" defaultChecked={methodHint==="mobile_banking"} />
                  Mobile Banking
                </label>
                <label className="flex items-center gap-2 rounded-md border px-3 py-2 bg-white">
                  <input type="radio" name="m" defaultChecked={methodHint==="card"} />
                  Card
                </label>
                <label className="flex items-center gap-2 rounded-md border px-3 py-2 bg-white">
                  <input type="radio" name="m" defaultChecked={methodHint==="other"} />
                  Other
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                className="px-4 py-2 rounded-md border"
                onClick={() => finish("canceled")}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded-md bg-rose-600 text-white"
                onClick={() => finish("failed")}
                disabled={submitting}
              >
                Fail
              </button>
              <button
                className="px-4 py-2 rounded-md bg-emerald-600 text-white"
                onClick={() => finish("success")}
                disabled={submitting}
              >
                Pay Now (Success)
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-4">
          This is a demo gateway page that imitates a third-party checkout flow for testing.
        </p>
      </div>
    </section>
  );
}
