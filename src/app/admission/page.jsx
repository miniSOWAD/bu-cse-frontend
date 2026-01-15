import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Admission | CSE BU",
};

export default function AdmissionPage() {
  return (
    <>
      {/* Hero */}
      <section id="admission-hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/admission.jpg" // put your hero image in /public/admission.jpg
            alt="Admission"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">Admission</h1>
          <p className="mt-4 text-white/90">
            Key updates for Undergraduate &amp; Postgraduate applicants.
          </p>
        </div>
      </section>

      {/* Two sections */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          {/* Undergraduate */}
          <article className="rounded-2xl border border-bu-200/60 bg-white shadow-soft p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-bu-50 text-bu-600 font-bold">
                UG
              </span>
              <h2 className="text-2xl font-extrabold text-bu-600">
                Undergraduate Admissions (BSc in CSE)
              </h2>
            </div>

            <p className="mt-4 text-slate-700 leading-relaxed">
              This page will be updated soon after the{" "}
              <span className="font-semibold">GST admission season</span> is
              over. Please check back later for detailed instructions, important
              dates, and required documents.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-1">
                Coming soon
              </span>
              <Link
                href="/notice"
                className="text-bu-600 hover:underline text-sm font-medium"
              >
                See latest notices →
              </Link>
            </div>
          </article>

          {/* Postgraduate */}
          <article className="rounded-2xl border border-bu-200/60 bg-white shadow-soft p-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-bu-50 text-bu-600 font-bold">
                PG
              </span>
              <h2 className="text-2xl font-extrabold text-bu-600">
                Postgraduate Admissions (MSc in CSE)
              </h2>
            </div>

            <p className="mt-4 text-slate-700 leading-relaxed">
              The admission process for the{" "}
              <span className="font-semibold">Session 2024–25</span> will{" "}
              <span className="font-semibold">soon start</span>. Detailed
              guidelines, eligibility criteria, and schedules will be published
              here.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1">
                Opening soon
              </span>
              <Link
                href="/notice"
                className="text-bu-600 hover:underline text-sm font-medium"
              >
                Watch announcements →
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
