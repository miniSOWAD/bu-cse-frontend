import Image from "next/image";

export const metadata = {
  title: "Notice Board | CSE BU",
};

const NOTICES = [
  {
    title: "Orientation Program for Freshers 2025",
    body: (
      <>
        The orientation program for 1st-year students will be held on{" "}
        <span className="font-semibold">15th September 2025</span> at the
        university auditorium.
      </>
    ),
    published: "Published: 10 Aug 2025",
  },
  {
    title: "Midterm Exam Schedule — Fall 2025",
    body: (
      <>
        The midterm examinations for Fall 2025 will begin on{" "}
        <span className="font-semibold">3rd October 2025</span>. Detailed
        routines are available in the exam section.
      </>
    ),
    published: "Published: 05 Aug 2025",
  },
  {
    title: "Research Grant Opportunities 2025",
    body: (
      <>
        Faculty and postgraduate students are invited to apply for internal
        research grants. Deadline:{" "}
        <span className="font-semibold">30th September 2025</span>.
      </>
    ),
    published: "Published: 01 Aug 2025",
  },
];

export default function NoticePage() {
  return (
    <>
      {/* Hero Section */}
      <section id="hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/faculty.jpg"
            alt="Notice Board Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">
            Department Notice Board
          </h1>
          <p className="mt-4 text-lg text-white/90">
            Stay updated with the latest announcements, academic schedules, and
            departmental news.
          </p>
        </div>
      </section>

      {/* Notices */}
      <section id="notices" className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-bu-600">Notice Board</h2>

          <div className="mt-8 space-y-8">
            {NOTICES.map((n, i) => (
              <article key={i}>
                <h3 className="text-xl font-semibold text-bu-600">{n.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                <p className="mt-1 text-xs text-slate-500">{n.published}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
