// src/app/academics/AcademicsClient.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

/* ------------------ Static room definitions ------------------ */
const ROOMS = [
  { key: "classroom1", label: "Classroom 1" },
  { key: "apl",        label: "Advanced Programming Lab" },
  { key: "anl",        label: "Advanced Networking Lab" },
  { key: "iot",        label: "IoT Lab" },
  { key: "dld",        label: "DLD Lab" },
];

const RoomBadge = ({ booked }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold border
      ${booked ? "bg-rose-100 text-rose-800 border-rose-200" : "bg-emerald-100 text-emerald-800 border-emerald-200"}`}
  >
    {booked ? "Booked" : "Available"}
  </span>
);

const useSwal = () => {
  return async (opts) => (await import("sweetalert2")).default.fire(opts);
};

/* ------------------ Rooms Modal (golden glass, extra blur) ------------------ */
function RoomsModal({
  open,
  onClose,
  mode = "view",                 // "view" or "book"
  faculty = [],                  // [{_id, name}, ...]
  bookings = {},                 // { [roomKey]: booking }
  onBook,                        // (roomKey, {teacherId, session}) => Promise
  onCancel,                      // (bookingId) => Promise
  currentUserId,                 // user id for cancel permission
}) {
  const [selectedTeacher, setSelectedTeacher] = useState({});
  const [sessionText, setSessionText] = useState({});
  const swal = useSwal();

  useEffect(() => {
    if (open) {
      setSelectedTeacher({});
      setSessionText({});
    }
  }, [open]);

  if (!open) return null;

  const teacherNameById = (id) => faculty.find((f) => f._id === id)?.name || "Unknown";

  const bookRoom = async (roomKey) => {
    const teacherId = selectedTeacher[roomKey] || "";
       const session = (sessionText[roomKey] || "").trim();

    if (!teacherId) {
      await swal({ title: "Pick a teacher", text: "Please select a teacher for this room.", icon: "info" });
      return;
    }
    if (!session) {
      await swal({ title: "Add session", text: "Please enter your batch session.", icon: "info" });
      return;
    }

    try {
      await onBook(roomKey, { teacherId, session });
    } catch { /* surfaced by parent */ }
  };

  const canCancel = (b) => b && (b.createdBy === currentUserId || b.createdBy?._id === currentUserId);

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 grid place-items-center p-4">
      <div className="modalGlass relative w-full max-w-5xl overflow-hidden">
        {/* Header */}
        <div className="relative z-10 p-4 border-b border-amber-200/25 flex items-center justify-between">
          <div className="text-lg font-semibold">
            {mode === "book" ? "Book a Room (CR only)" : "Room Status"}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-md border border-white/20 bg-white/18 hover:bg-white/28 backdrop-blur px-2 py-2 transition"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 p-4 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROOMS.map((r) => {
            const b = bookings[r.key];
            const isBooked = !!b;

            return (
              <div
                key={r.key}
                className={`rounded-xl border p-4 shadow-sm transition
                  ${isBooked ? "border-rose-300 bg-rose-50/90" : "border-emerald-200 bg-emerald-50/85"}`}
              >
                <div className="flex items-start justify-between">
                  <div className="font-semibold">{r.label}</div>
                  <RoomBadge booked={isBooked} />
                </div>

                <div className="mt-2 text-sm">
                  {isBooked ? (
                    <>
                      <div>
                        <span className="text-slate-600">Teacher: </span>
                        <span className="font-medium">
                          {b.teacher?.name || b.teacherName || (b.teacherId ? teacherNameById(b.teacherId) : "—")}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600">Session: </span>
                        <span className="font-medium">{b.session || "—"}</span>
                      </div>
                      {b.createdByName && (
                        <div className="text-slate-500">Booked by: {b.createdByName}</div>
                      )}
                    </>
                  ) : (
                    <div className="text-slate-500">No booking</div>
                  )}
                </div>

                {mode === "book" && (
                  <div className="mt-3 space-y-2">
                    <label className="block text-xs font-medium text-slate-600">
                      Assign Teacher
                    </label>
                    <select
                      disabled={isBooked}
                      className="w-full rounded-md border px-3 py-2 bg-white disabled:bg-slate-100"
                      value={selectedTeacher[r.key] || ""}
                      onChange={(e) =>
                        setSelectedTeacher((s) => ({ ...s, [r.key]: e.target.value }))
                      }
                    >
                      <option value="">Select a teacher…</option>
                      {faculty.map((t) => (
                        <option key={t._id} value={t._id}>{t.name}</option>
                      ))}
                    </select>

                    <label className="block text-xs font-medium text-slate-600">
                      Batch Session (e.g. 2019-20)
                    </label>
                    <input
                      disabled={isBooked}
                      className="w-full rounded-md border px-3 py-2 disabled:bg-slate-100"
                      placeholder="Your batch session"
                      value={sessionText[r.key] || ""}
                      onChange={(e) =>
                        setSessionText((s) => ({ ...s, [r.key]: e.target.value }))
                      }
                    />

                    <div className="flex gap-2">
                      <button
                        disabled={isBooked}
                        onClick={() => bookRoom(r.key)}
                        className="rounded-md bg-bu-600 text-white px-3 py-1.5 disabled:opacity-60"
                      >
                        Book
                      </button>
                      {isBooked && canCancel(b) && (
                        <button
                          onClick={() => onCancel(b._id)}
                          className="rounded-md bg-rose-600 text-white px-3 py-1.5"
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Golden transparent glass — EXTRA BLUR + LESS TRANSPARENT + SOFT BORDER */}
        <style jsx>{`
          .modalGlass {
            border-radius: 18px;
            /* Stronger blur + a touch more saturation & brightness */
            backdrop-filter: blur(56px) saturate(165%) brightness(1.05);
            -webkit-backdrop-filter: blur(56px) saturate(165%) brightness(1.05);
            /* Less transparent than before */
            background: linear-gradient(
              135deg,
              rgba(255, 255, 255, 0.46),
              rgba(255, 255, 255, 0.30)
            );
            /* Soft golden edge */
            border: 1px solid rgba(255, 215, 0, 0.20);
            /* Softer shadow + gentle inner highlight */
            box-shadow:
              0 16px 42px rgba(161, 98, 7, 0.14),
              inset 0 1px 0 rgba(255, 255, 255, 0.52),
              0 0 0 1px rgba(255, 255, 255, 0.04);
            position: relative;
          }
          .modalGlass::before {
            content: "";
            position: absolute;
            inset: 0;
            pointer-events: none;
            background:
              radial-gradient(
                80% 100% at 12% 0%,
                rgba(255, 215, 0, 0.16),
                rgba(255, 215, 0, 0.08) 45%,
                transparent 70%
              ),
              radial-gradient(
                80% 100% at 88% 100%,
                rgba(255, 215, 0, 0.14),
                rgba(255, 215, 0, 0.06) 45%,
                transparent 70%
              );
            mix-blend-mode: screen;
          }
        `}</style>
      </div>
    </div>
  );
}

/* ------------------ Main Page ------------------ */
export default function AcademicsClient() {
  const user = useAuth((s) => s.user);
  const isCR = user?.role === "cr";
  const currentUserId = user?._id || user?.id;

  const [faculty, setFaculty] = useState([]);
  const [bookings, setBookings] = useState({}); // { [roomKey]: booking }
  const [viewOpen, setViewOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);

  const swal = useSwal();

  // Load faculty + current bookings
  useEffect(() => {
    (async () => {
      try {
        const pf = await api.get("/people?category=faculty");
        if (Array.isArray(pf.data)) setFaculty(pf.data);
      } catch {}
      try {
        const rb = await api.get("/room-bookings");
        const map = {};
        (Array.isArray(rb.data) ? rb.data : []).forEach((b) => (map[b.roomKey] = b));
        setBookings(map);
      } catch {}
    })();
  }, []);

  const refreshBookings = async () => {
    const { data } = await api.get("/room-bookings");
    const map = {};
    (Array.isArray(data) ? data : []).forEach((b) => (map[b.roomKey] = b));
    setBookings(map);
  };

  const handleBook = async (roomKey, { teacherId, session }) => {
    try {
      await api.post("/room-bookings", { roomKey, teacherId, session });
      await refreshBookings();
      await swal({ title: "Booked", icon: "success", timer: 900, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || "Booking failed";
      await swal({ title: "Error", text: msg, icon: "error" });
      throw e;
    }
  };

  const handleCancel = async (bookingId) => {
    const res = await swal({
      title: "Cancel this booking?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cancel booking",
      confirmButtonColor: "#dc2626",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/room-bookings/${bookingId}`);
      await refreshBookings();
      await swal({ title: "Canceled", icon: "success", timer: 800, showConfirmButton: false });
    } catch (e) {
      const msg = e?.response?.data?.message || "Cancel failed";
      await swal({ title: "Error", text: msg, icon: "error" });
    }
  };

  return (
    <>
      {/* HERO — Academics */}
      <section id="academics-hero" className="relative">
        <div className="absolute inset-0">
          <Image
            src="/privacy.jpg"
            alt="Academics"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">Academics</h1>
          <p className="mt-3 text-white/90">
            Courses, routine, and key academic dates — all in one place.
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={() => setViewOpen(true)}
              className="rounded-md bg-white text-bu-600 font-semibold px-4 py-2 shadow-soft hover:bg-bu-50"
            >
              View room status
            </button>
            {isCR && (
              <button
                onClick={() => setBookOpen(true)}
                className="rounded-md bg-bu-400 text-black font-semibold px-4 py-2 shadow-soft hover:opacity-95"
              >
                Book a room (CR)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ROUTINE (simple table, dummy data) */}
      <section id="routine" className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-bu-600">Class Routine</h2>
          <p className="mt-2 text-slate-700">Sample weekly routine (UG &amp; Graduate).</p>

          <div className="mt-6 overflow-x-auto rounded-lg border border-bu-200/60">
            <table className="w-full text-left text-sm">
              <thead className="bg-bu-50 text-bu-600">
                <tr>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bu-200/60">
                <tr>
                  <td className="px-4 py-3">Sunday</td>
                  <td className="px-4 py-3">09:00–10:30</td>
                  <td className="px-4 py-3">CSE 2101 — Data Structures</td>
                  <td className="px-4 py-3">Undergraduate</td>
                  <td className="px-4 py-3">Room 302</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Sunday</td>
                  <td className="px-4 py-3">11:00–12:30</td>
                  <td className="px-4 py-3">CSE 5302 — Advanced ML</td>
                  <td className="px-4 py-3">Graduate</td>
                  <td className="px-4 py-3">Lab A2</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Monday</td>
                  <td className="px-4 py-3">10:45–12:15</td>
                  <td className="px-4 py-3">CSE 2203 — Algorithms</td>
                  <td className="px-4 py-3">Undergraduate</td>
                  <td className="px-4 py-3">Room 204</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Tuesday</td>
                  <td className="px-4 py-3">09:00–10:30</td>
                  <td className="px-4 py-3">CSE 5404 — Distributed Systems</td>
                  <td className="px-4 py-3">Graduate</td>
                  <td className="px-4 py-3">Room 105</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Wednesday</td>
                  <td className="px-4 py-3">01:30–03:00</td>
                  <td className="px-4 py-3">CSE 2305 — Database Systems</td>
                  <td className="px-4 py-3">Undergraduate</td>
                  <td className="px-4 py-3">Lab DB1</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Thursday</td>
                  <td className="px-4 py-3">11:00–12:30</td>
                  <td className="px-4 py-3">CSE 5201 — Research Methods</td>
                  <td className="px-4 py-3">Graduate</td>
                  <td className="px-4 py-3">Seminar Hall</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 text-sm">
            <a href="/files/routine-ug.pdf" className="text-bu-600 hover:underline mr-4">
              Download UG Routine (PDF)
            </a>
            <a href="/files/routine-grad.pdf" className="text-bu-600 hover:underline">
              Download Graduate Routine (PDF)
            </a>
          </div>
        </div>
      </section>

      {/* COURSES (UG + Graduate only) */}
      <section id="courses" className="py-12 bg-bu-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-bu-600">Courses</h2>
          <p className="mt-2 text-slate-700">Overview of offered courses (sample lists).</p>

          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-bu-200/60 bg-white p-6">
              <h3 className="text-xl font-semibold text-bu-600">Undergraduate (BSc in CSE)</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc list-inside">
                <li>CSE 1101 — Introduction to Programming</li>
                <li>CSE 2101 — Data Structures</li>
                <li>CSE 2203 — Algorithms</li>
                <li>CSE 2305 — Database Systems</li>
                <li>CSE 2407 — Computer Networks</li>
                <li>CSE 2509 — Operating Systems</li>
              </ul>
              <Link href="/academics/undergraduate" className="mt-4 inline-block text-bu-600 hover:underline text-sm">
                See full UG course catalog →
              </Link>
            </div>

            <div className="rounded-lg border border-bu-200/60 bg-white p-6">
              <h3 className="text-xl font-semibold text-bu-600">Graduate (MSc in CSE)</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc list-inside">
                <li>CSE 5101 — Advanced Algorithms</li>
                <li>CSE 5201 — Research Methods</li>
                <li>CSE 5302 — Machine Learning</li>
                <li>CSE 5404 — Distributed Systems</li>
                <li>CSE 5506 — Information Security</li>
                <li>CSE 5608 — Human–Computer Interaction</li>
              </ul>
              <Link href="/academics/graduate" className="mt-4 inline-block text-bu-600 hover:underline text-sm">
                See full Graduate course catalog →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ACADEMIC CALENDAR (simple list, dummy dates) */}
      <section id="academic-calendar" className="py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-bu-600">Academic Calendar</h2>
          <p className="mt-2 text-slate-700">Key dates for the current academic year.</p>

          <div className="mt-6 rounded-lg border border-bu-200/60 overflow-hidden">
            <ul className="divide-y divide-bu-200/60 text-sm">
              <li className="flex items-center justify-between px-4 py-3">
                <span>Fall Semester Starts</span>
                <time className="text-slate-600">01 Sep 2025</time>
              </li>
              <li className="flex items-center justify-between px-4 py-3 bg-bu-50/50">
                <span>Course Add/Drop Deadline</span>
                <time className="text-slate-600">10 Sep 2025</time>
              </li>
              <li className="flex items-center justify-between px-4 py-3">
                <span>Midterm Examinations</span>
                <time className="text-slate-600">03–10 Oct 2025</time>
              </li>
              <li className="flex items-center justify-between px-4 py-3 bg-bu-50/50">
                <span>Project/Thesis Proposal Submission (Graduate)</span>
                <time className="text-slate-600">20 Oct 2025</time>
              </li>
              <li className="flex items-center justify-between px-4 py-3">
                <span>Final Examinations</span>
                <time className="text-slate-600">12–22 Dec 2025</time>
              </li>
              <li className="flex items-center justify-between px-4 py-3 bg-bu-50/50">
                <span>Semester Break</span>
                <time className="text-slate-600">23 Dec 2025 – 03 Jan 2026</time>
              </li>
            </ul>
          </div>

          <div className="mt-4 text-sm">
            <a href="/files/academic-calendar.pdf" className="text-bu-600 hover:underline">
              Download full calendar (PDF)
            </a>
          </div>
        </div>
      </section>

      {/* MODALS */}
      <RoomsModal
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        mode="view"
        faculty={faculty}
        bookings={bookings}
        onBook={handleBook}
        onCancel={handleCancel}
        currentUserId={currentUserId}
      />
      <RoomsModal
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        mode="book"
        faculty={faculty}
        bookings={bookings}
        onBook={handleBook}
        onCancel={handleCancel}
        currentUserId={currentUserId}
      />
    </>
  );
}
