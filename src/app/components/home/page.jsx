import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "CSE BU Home",
};

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section id="hero" className="relative bg-bu-600">
        {/* Background image */}
        <div className="absolute inset-0">
          <Image
            src="/img/admission.jpg"
            alt="CSE Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            কম্পিউটার বিজ্ঞান ও প্রকৌশল বিভাগ
          </h1>
          <p className="mt-4 text-4xl max-w-2xl mx-auto text-white/90">
            বরিশাল বিশ্ববিদ্যালয়
          </p>
        </div>
      </section>

      {/* Chairman’s Message */}
      <section id="chairman-message" className="py-16 bg-bu-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-10 items-center">
          {/* Photo */}
          <div className="flex justify-center">
            <Image
              src="/img/chairman.jpg"
              alt="Chairman of CSE Department"
              width={256}
              height={256}
              className="w-64 h-64 object-cover rounded-2xl shadow-soft border-4 border-white ring-2 ring-bu-200"
            />
          </div>

          {/* Message */}
          <div>
            <h2 className="text-3xl font-extrabold text-bu-600 mb-4">Chairman’s Message</h2>
            <p className="text-slate-700 leading-relaxed">
              Welcome to the Department of Computer Science &amp; Engineering at Barishal
              University. Our mission is to foster innovation, nurture critical thinking, and
              prepare students to address the challenges of the ever-evolving digital world.
            </p>
            <p className="mt-4 text-slate-700 leading-relaxed">
              Through quality teaching, advanced research, and strong industry collaboration,
              we aim to empower our graduates with the knowledge and skills required to excel
              in both academia and professional practice.
            </p>

            <div className="mt-6">
              <p className="font-semibold text-bu-600">Dr. Rahat Hossain Faisal</p>
              <p className="text-sm text-slate-600">Chairman, Department of CSE</p>
            </div>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section id="overview" className="py-16 bg-bu-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-10 items-center">
          {/* Text */}
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-bu-600 mb-4">
              Department Overview
            </h2>
            <p className="text-slate-700 leading-relaxed">
              The Department of Computer Science &amp; Engineering at Barishal University is a
              hub of innovation, research, and academic excellence. With a strong foundation
              in both theoretical and applied computer science, we prepare our students to
              become future leaders in technology, research, and industry.
            </p>
            <p className="mt-4 text-slate-700 leading-relaxed">
              Our programs are designed to foster critical thinking, hands-on problem-solving,
              and collaboration. From Artificial Intelligence and Cybersecurity to
              Human-Computer Interaction and Cloud Computing, we cover a wide range of
              cutting-edge areas.
            </p>
            <div className="mt-6 flex gap-4">
              <Link
                href="/about"
                className="inline-flex items-center px-6 py-3 rounded-md bg-bu-600 text-white font-semibold hover:opacity-95 shadow-soft"
              >
                Learn More
              </Link>
              <Link
                href="/academics"
                className="inline-flex items-center px-6 py-3 rounded-md bg-white border border-bu-200 text-bu-600 font-semibold hover:bg-bu-50 shadow-soft"
              >
                Our Programs
              </Link>
            </div>
          </div>

          {/* Illustration */}
          <div className="relative">
            <Image
              src="/img/about.jpg"
              alt="Department overview"
              width={1200}
              height={800}
              className="w-full rounded-2xl shadow-soft ring-1 ring-bu-200/60 object-cover"
            />
            <div className="absolute -bottom-5 -right-5 bg-white px-6 py-4 rounded-xl shadow-soft border border-bu-200">
              <p className="text-bu-600 font-bold text-xl">10+ Years</p>
              <p className="text-slate-600 text-sm">of Excellence in Computing</p>
            </div>
          </div>
        </div>
      </section>

      {/* Counts */}
      <section id="counts" className="relative isolate">
        {/* Background */}
        <div className="absolute inset-0">
          <Image
            src="/img/alumni.jpg"
            alt="CSE background"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-bu-600/40 via-bu-400/20 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-white">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold">CSE at a Glance</h2>
            <p className="mt-3 text-white/90">A snapshot of our vibrant department.</p>
          </div>

          {/* Counters */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-6 text-center shadow-soft">
              <div className="text-4xl font-extrabold">250+</div>
              <div className="mt-1 text-sm uppercase tracking-wide text-bu-200">Students</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-6 text-center shadow-soft">
              <div className="text-4xl font-extrabold">10+</div>
              <div className="mt-1 text-sm uppercase tracking-wide text-bu-200">Faculty</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-6 text-center shadow-soft">
              <div className="text-4xl font-extrabold">10+</div>
              <div className="mt-1 text-sm uppercase tracking-wide text-bu-200">Labs</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-6 text-center shadow-soft">
              <div className="text-4xl font-extrabold">150+</div>
              <div className="mt-1 text-sm uppercase tracking-wide text-bu-200">Research Projects</div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm text-white/90">
            <div className="text-center">
              Publications (last 3 yrs): <span className="font-semibold">150+</span>
            </div>
            <div className="text-center">
              Alumni worldwide: <span className="font-semibold">400+</span>
            </div>
            <div className="text-center">
              Industry MoUs: <span className="font-semibold">12</span>
            </div>
            <div className="text-center">
              Clubs &amp; Societies: <span className="font-semibold">6</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
