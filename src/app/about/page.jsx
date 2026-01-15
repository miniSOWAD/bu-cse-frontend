import Image from "next/image";

export const metadata = { title: "About | CSE BU" };

export default function AboutPage() {
  return (
    <>
      {/* HERO */}
      <section id="hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/courses.jpg"
            alt="CSE About background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center text-white">
          <h1 className="mt-4 text-2xl md:text-5xl font-extrabold leading-tight">
            About Us
          </h1>
        </div>
      </section>

      {/* History */}
      <section id="history" className="py-16 bg-bu-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-bu-600">
            History of the Department
          </h2>
          <p className="mt-6 text-lg text-slate-700 leading-relaxed text-justify">
            The Department of Computer Science &amp; Engineering at Barishal University was
            established in <span className="font-semibold text-bu-600">2012</span>, with a
            vision to provide world-class education in computing and technology. Starting with
            a small group of dedicated faculty and students, the department has rapidly grown
            into a hub of academic excellence.
          </p>
          <p className="mt-4 text-lg text-slate-700 leading-relaxed text-justify">
            Over the years, the department has expanded its academic programs, introduced
            cutting-edge laboratories, and fostered a culture of innovation and research.
            With the launch of postgraduate programs in{" "}
            <span className="font-semibold text-bu-600">2019</span>, the department further
            strengthened its role in producing skilled professionals and researchers.
          </p>
          <p className="mt-4 text-lg text-slate-700 leading-relaxed text-justify">
            Today, the Department of CSE stands as a vibrant community of{" "}
            <span className="font-semibold text-bu-600">students, faculty, and researchers</span>,
            contributing significantly to advancements in artificial intelligence, cybersecurity,
            human-computer interaction, and beyond. Our commitment to excellence continues to
            shape the future of computing in Bangladesh and the world.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section id="mission-vision" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-start">
          {/* Mission */}
          <article className="rounded-2xl border border-bu-200/60 bg-bu-50 p-8 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-bu-200 flex items-center justify-center">
                <span className="font-bold text-bu-600">M</span>
              </div>
              <h2 className="text-2xl font-extrabold text-bu-600">Our Mission</h2>
            </div>
            <p className="mt-4 text-slate-700 leading-relaxed">
              To develop ethical, skilled graduates who can design, build, and scale impactful
              technologies through strong fundamentals, hands-on learning, and industry collaboration.
            </p>
            <ul className="mt-4 space-y-2 text-slate-700">
              <li>• Outcome-based curriculum aligned with global standards</li>
              <li>• Practical labs, projects, and internships</li>
              <li>• Community impact and entrepreneurship</li>
            </ul>
          </article>

          {/* Vision */}
          <article className="rounded-2xl border border-bu-200/60 bg-white p-8 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-bu-200 flex items-center justify-center">
                <span className="font-bold text-bu-600">V</span>
              </div>
              <h2 className="text-2xl font-extrabold text-bu-600">Our Vision</h2>
            </div>
            <p className="mt-4 text-slate-700 leading-relaxed">
              To be a nationally recognized center of excellence in computer science education
              and research, fostering innovation and leadership for a sustainable digital future.
            </p>
            <ul className="mt-4 space-y-2 text-slate-700">
              <li>• Cutting-edge research and interdisciplinary collaboration</li>
              <li>• Inclusive, learner-centric environment</li>
              <li>• Global partnerships and societal impact</li>
            </ul>
          </article>
        </div>
      </section>
    </>
  );
}
