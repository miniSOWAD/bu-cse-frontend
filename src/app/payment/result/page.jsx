"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function PaymentResultPage() {
  const sp = useSearchParams();
  const status = sp.get("status") || "unknown";
  const tranId = sp.get("tranId") || "N/A";

  const tone =
    status === "success"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "failed"
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : status === "canceled"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-slate-50 text-slate-700 border-slate-200";

  const title =
    status === "success"
      ? "Payment Successful"
      : status === "failed"
      ? "Payment Failed"
      : status === "canceled"
      ? "Payment Canceled"
      : "Payment Status";

  return (
    <section className="py-16 bg-white">
      <div className="max-w-2xl mx-auto px-4">
        <div className={`rounded-2xl border p-6 shadow-soft ${tone}`}>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="mt-2 text-sm">
            Transaction ID: <span className="font-mono">{tranId}</span>
          </p>

          <div className="mt-6 flex items-center gap-3">
            <Link
              href="/payment"
              className="px-4 py-2 rounded-md border bg-white"
            >
              Make another payment
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-md bg-bu-600 text-white"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
