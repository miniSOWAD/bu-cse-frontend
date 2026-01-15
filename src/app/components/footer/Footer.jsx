"use client"

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Footer() {

   const currentPath = usePathname();   // 👈 renamed
    const isDashboard = currentPath?.includes("dashboard");
    if (isDashboard) return null; 
  
  return (
    <footer className="bg-bu-600 text-white">
      {/* Top strip */}
      <div className="border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
          {/* Logo + name */}
          <div className="flex items-center gap-3">
            <Image
              src="/download.png"
              alt="Barishal University CSE"
              width={56}
              height={56}
              className="bg-white rounded-sm p-1 shadow-soft object-contain"
            />
            <div>
              <p className="text-lg font-bold leading-tight">Barishal University</p>
              <p className="text-sm text-bu-50">Department of Computer Science &amp; Engineering</p>
            </div>
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-3">
            {[
              { href: "#", label: "Facebook", icon: "M18 2H6a2 2 0 00-2 2v16l4-4h10a2 2 0 002-2V4a2 2 0 00-2-2z" }, // placeholder chat icon
            ].map((s, i) => (
              <a key={i} href={s.href} aria-label={s.label}
                 className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition">
                {/* Replace with your preferred icon set if needed */}
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d={s.icon} />
                </svg>
              </a>
            ))}
            {/* Simple examples with brand letters if you don't want external icon libs */}
            {["F", "X", "in", "YT", "IG"].map((t) => (
              <a key={t} href="#" aria-label={t}
                 className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition text-sm font-semibold">
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {/* About */}
        <div>
          <h3 className="text-lg font-semibold mb-4">About CSE</h3>
          <p className="text-sm text-bu-50">
            Advancing learning, research, and innovation in computing through rigorous
            academics and industry collaboration.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-bu-200">About Us</Link></li>
            <li><Link href="/academics" className="hover:text-bu-200">Academics</Link></li>
            <li><Link href="/research" className="hover:text-bu-200">Research</Link></li>
            <li><Link href="/admission" className="hover:text-bu-200">Admissions</Link></li>
            <li><Link href="/notice" className="hover:text-bu-200">Notice Board</Link></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Resources</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/faculty-staff" className="hover:text-bu-200">Faculty</Link></li>
            <li><Link href="/events" className="hover:text-bu-200">Events</Link></li>
            <li><Link href="/news" className="hover:text-bu-200">News &amp; Updates</Link></li>
            <li><Link href="/gallery" className="hover:text-bu-200">Gallery</Link></li>
            <li><Link href="/contact" className="hover:text-bu-200">Contact</Link></li>
          </ul>
        </div>

        {/* Contact / Newsletter */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Contact</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="mt-1">📍</span>
              <span>Barishal University, Barishal, Bangladesh</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1">📞</span>
              <a href="tel:+880-0000-000000" className="hover:text-bu-200">+880-0000-000000</a>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1">✉️</span>
              <a href="mailto:cse@bu.ac.bd" className="hover:text-bu-200">cse@bu.ac.bd</a>
            </li>
          </ul>

          <h3 className="text-lg font-semibold mt-6 mb-3">Newsletter</h3>
          <form
            className="flex flex-col sm:flex-row gap-2"
            onSubmit={(e) => { e.preventDefault(); alert("Subscribed!"); }}
          >
            <input
              type="email" required placeholder="Enter your email"
              className="w-full px-3 py-2 rounded-md text-black focus:outline-none focus:ring-2 focus:ring-bu-400"
            />
            <button
              type="submit"
              className="bg-bu-400 hover:bg-bu-200 text-black px-4 py-2 rounded-md font-semibold"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-bu-700 text-sm">
        <div className="max-w-7xl mx-auto py-2">
          <p className="text-center">
            &copy; {new Date().getFullYear()} Department of CSE, Barishal University. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
