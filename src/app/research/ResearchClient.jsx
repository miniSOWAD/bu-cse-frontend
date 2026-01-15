"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";

// ----- Provided research data (uses images from /public/research/*.jpg) -----
const RESEARCH = [
  {
    title: "Deep Learning for Healthcare",
    imageUrl: "/55.jpg",
    abstract: [
      "We explore neural architectures tuned for medical imaging and diagnostics.",
      "The project focuses on explainability to support clinical decision making.",
      "We curate multi-institution datasets with strict anonymization policies.",
      "Robustness under domain shift is evaluated across hospitals and devices.",
      "We integrate uncertainty estimation to flag low-confidence predictions.",
      "Deployment uses on-device inference pipelines in resource-limited settings.",
      "Human-in-the-loop studies assess real-world physician workflows.",
      "Results indicate reduced triage time and improved diagnostic consistency.",
    ],
  },
  {
    title: "Secure IoT Framework",
    imageUrl: "/11.jpg",
    abstract: [
      "This work proposes a modular security stack for heterogeneous IoT devices.",
      "We design lightweight cryptographic handshakes suited for low-power nodes.",
      "A policy engine enforces fine-grained access and revocation across gateways.",
      "The protocol supports over-the-air updates with rollback protection.",
      "Adversarial testing validates resilience against replay and MITM attacks.",
      "We provide a reference implementation on common microcontrollers.",
      "Edge analytics reduce cloud dependency while preserving privacy.",
      "Field trials demonstrate stable latency and secure provisioning at scale.",
    ],
  },
  {
    title: "User-Centered HCI for Rural Education",
    imageUrl: "/33.jpg",
    abstract: [
      "We co-design learning tools with teachers and students in rural schools.",
      "Low-bandwidth interaction patterns inform the interface constraints.",
      "A multilingual UI supports code-switching and local terminology.",
      "Offline-first content sync reduces dependency on continuous internet.",
      "Accessibility audits ensure readability on low-cost feature phones.",
      "Peer learning modules encourage collaborative problem solving.",
      "Teacher dashboards visualize progress and misconceptions.",
      "Pilots show improved engagement and measurable learning gains.",
    ],
  },
  {
    title: "Energy-Aware Distributed Systems",
    imageUrl: "/22.jpg",
    abstract: [
      "We target carbon-aware scheduling across geo-distributed clusters.",
      "Workloads shift to regions with greener energy in near real time.",
      "Forecast models predict renewable availability and grid intensity.",
      "Schedulers respect SLOs while optimizing for emissions and cost.",
      "We compare centralized vs decentralized control-plane designs.",
      "A simulator reproduces datacenter traces for fair evaluation.",
      "The prototype integrates with Kubernetes via custom operators.",
      "Experiments reveal significant emission reductions without SLO violations.",
    ],
  },
];

// Fallback faculty names (used if /people?category=faculty is unavailable)
const FALLBACK_FACULTY = [
  "Dr. Rahat Hossain Faisal",
  "Dr. Md Manjur Ahmed",
  "Md Erfan",
  "Md Samsuddoha",
  "Dr. Tania Islam",
  "Md Asif",
  "Md Mahbub E Noor",
];

// Pool for teammate names (students/researchers)
const MEMBER_POOL = [
  "Ayesha Karim",
  "Rafiq Hasan",
  "Nusrat Rahman",
  "Sajid Anwar",
  "Shamima Akter",
  "Mahfuz Rahman",
  "Tahmid Hasan",
  "Rizwana Chowdhury",
  "Mehedi Hasan",
  "Sumaiya Afrin",
  "Jannat Ara",
  "Farhan Hossain",
  "Ritika Saha",
  "Abrar Ahmed",
  "Sadia Noor",
  "Rubaiyat Islam",
  "Faisal Karim",
  "Nahid Hasan",
  "Tanzim Ahmed",
  "Nabila Zaman",
];

// Deterministic pseudo-random helpers (stable per index)
const seeded = (seed) => {
  const x = Math.sin(seed * 9999.999) * 10000;
  return x - Math.floor(x);
};
const pickOneSeeded = (arr, seed) => arr[Math.floor(seeded(seed) * arr.length)];
const pickManySeeded = (arr, count, seedBase) => {
  const copy = [...arr];
  // simple seeded shuffle-ish pick
  const out = [];
  for (let i = 0; i < copy.length; i++) {
    const j = i + Math.floor(seeded(seedBase + i) * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  for (let k = 0; k < Math.min(count, copy.length); k++) out.push(copy[k]);
  return out;
};

export default function ResearchClient() {
  const [facultyNames, setFacultyNames] = useState(FALLBACK_FACULTY);

  // Try to fetch real faculty names
  useEffect(() => {
    (async () => {
      try {
        if (!api) return; // if your api wrapper isn't present
        const res = await api.get("/people?category=faculty");
        if (Array.isArray(res.data) && res.data.length) {
          setFacultyNames(res.data.map((f) => f.name).filter(Boolean));
        }
      } catch {
        // fallback is already set
      }
    })();
  }, []);

  // Decorate research items with deterministic teacher + team + date
  const items = useMemo(() => {
    return RESEARCH.map((r, idx) => {
      const teacher = pickOneSeeded(facultyNames, idx + 1);
      const teamCount = 4 + Math.floor(seeded(idx + 2) * 7); // 4..10
      const teammates = pickManySeeded(
        MEMBER_POOL.filter((n) => n !== teacher),
        teamCount,
        100 + idx
      );

      // deterministic recent-ish issued date based on idx
      const issued = new Date(2025, 0, 10 + idx * 17); // Jan 10, 27, Feb 13, ...
      const issueDate = issued.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      });

      return {
        ...r,
        teacher,
        teammates,
        teamCount,
        issueDate,
        description: r.abstract.join(" "),
      };
    });
  }, [facultyNames]);

  return (
    <>
      {/* HERO */}
      <section id="research-hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/55.jpg"
            alt="Research background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">Research at CSE</h1>
          <p className="mt-3 text-white/90 max-w-2xl mx-auto">
            Driving innovation in computing through impactful research, publications, and labs.
          </p>
        </div>
      </section>

      {/* CARDS */}
      <section id="research-cards" className="py-16 bg-bu-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-bu-600">Featured Research</h2>
          <p className="mt-2 text-slate-700">
            Each project includes a lead teacher, a multidisciplinary team, and a summary.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <article
                key={it.title}
                className="rounded-xl overflow-hidden border border-bu-200/60 bg-white shadow-soft flex flex-col"
              >
                {/* Image on top */}
                <div className="relative w-full h-48">
                  <Image
                    src={it.imageUrl}
                    alt={it.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-semibold text-bu-600">{it.title}</h3>

                  <div className="mt-2 text-sm text-slate-600">
                    <div>
                      <span className="font-medium text-slate-700">Lead:</span>{" "}
                      <span>{it.teacher}</span>
                    </div>
                    <div className="mt-1">
                      <span className="font-medium text-slate-700">Issue date:</span>{" "}
                      <time>{it.issueDate}</time>
                    </div>
                    <div className="mt-1">
                      <span className="font-medium text-slate-700">Team ({it.teamCount}):</span>{" "}
                      <span className="text-slate-700">
                        {it.teammates.join(", ")}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {it.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
