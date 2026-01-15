import Image from "next/image";

export const metadata = {
  title: "Campus Life | CSE BU",
};

const cards = [
  {
    title: "Central Library",
    img: "/contact.jpg",
    desc:
      "Quiet study zones, rich print collections, and a growing digital catalog of journals, theses, and e-books. Open late during exams with group rooms you can reserve.",
  },
  {
    title: "Modern Labs",
    img: "/gallery.jpg",
    desc:
      "Programming, networking, IoT and DLD labs equipped for hands-on courses, research prototypes, and competitive project work.",
  },
  {
    title: "Auditorium",
    img: "/faculty.jpg",
    desc:
      "Our 600-seat venue hosts seminars, tech talks, cultural fests, and annual convocations—where ideas meet an audience.",
  },
  {
    title: "Academic Building",
    img: "/home.jpeg",
    desc:
      "Light-filled classrooms, faculty offices, and collaborative nooks designed to make discussions and advisor hours effortless.",
  },
  {
    title: "Sports Ground",
    img: "/lab.jpg",
    desc:
      "Cricket nets, football pitch, and athletic tracks—host to inter-university tournaments and evening pick-up games.",
  },
  {
    title: "Road in front of BU",
    img: "/club.jpg",
    desc:
      "A leafy avenue lined with student hangouts. Perfect for a quick tea, a long walk, or golden-hour photos after class.",
  },
];

export default function CampusLifePage() {
  return (
    <>
      {/* Hero */}
      <section id="campus-hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/terms.jpg"
            alt="Campus life"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">
            Campus Life at Barishal University
          </h1>
          <p className="mt-4 text-lg text-white/90 max-w-2xl mx-auto">
            Experience a vibrant campus with modern facilities, cultural activities,
            and a supportive community.
          </p>
        </div>
      </section>

      {/* Alternating white cards with gaps */}
      <section id="campus-gallery" className="py-16 bg-bu-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-bu-600 text-center">
            Explore Our Campus
          </h2>
          <p className="mt-2 text-center text-slate-600">
            A glimpse into the facilities, events, and student life at the Department of CSE.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-10 md:gap-12">
            {cards.map((c, i) => {
              const imageEl = (
                <div className="relative w-full md:w-1/2 h-64 md:h-72">
                  <Image
                    src={c.img}
                    alt={c.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority={i < 2}
                  />
                </div>
              );

              const textEl = (
                <div className="w-full md:w-1/2 p-6">
                  <h3 className="text-2xl font-semibold text-bu-600">{c.title}</h3>
                  <p className="mt-3 text-slate-700 leading-relaxed">{c.desc}</p>
                </div>
              );

              const content =
                i % 2 === 1 ? (
                  // Odd index: text left, image right
                  <div className="flex flex-col md:flex-row items-stretch">
                    {textEl}
                    {imageEl}
                  </div>
                ) : (
                  // Even index: image left, text right
                  <div className="flex flex-col md:flex-row items-stretch">
                    {imageEl}
                    {textEl}
                  </div>
                );

              return (
                <article
                  key={c.title}
                  className="rounded-2xl border border-bu-200/60 bg-white shadow-soft overflow-hidden"
                >
                  {content}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
