"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/academics", label: "Academics" },
  { href: "/admission", label: "Admission" },
  { href: "/faculty", label: "Faculty & Staff" },
  { href: "/research", label: "Research" },
  { href: "/campus-life", label: "Campus Life" },
  { href: "/notice", label: "Notice Board" },
  { href: "/contact", label: "Contact" },
    { href: "/payment", label: "Payment" },
];

const roleRouteMap = { admin:"admin", teacher:"teacher", staff:"staff", student:"student", cr:"cr" };

export default function MainNav() {
  const pathname = usePathname();
  const router = useRouter();

  // ✅ Always call store hooks in the same order, unconditionally
  const user = useAuth((s) => s.user);
  const hydrateFromToken = useAuth((s) => s.hydrateFromToken);
  const isReady = useAuth((s) => s.isReady);
  const isLoading = useAuth((s) => s.isLoading);
  const doLogout = useAuth((s) => s.logout);

  // ✅ Local hooks also unconditionally
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // effects
  useEffect(() => { hydrateFromToken(); }, [hydrateFromToken]);
  useEffect(() => { setOpen(false); setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    const onDocClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    const onEsc = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("touchstart", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("touchstart", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  // derived
  const isDashboard = pathname?.startsWith("/dashboard");
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const initials = (name = "") => name.split(" ").map(p=>p[0]).filter(Boolean).join("").slice(0,2).toUpperCase() || "U";
  const dashPath = user ? `/dashboard/${roleRouteMap[user.role] || "student"}` : "/login";

  const handleLogout = () => {
    doLogout();
    setMenuOpen(false);
    router.push("/login");
  };

  // ✅ If you want to hide navbar on dashboard pages, do it *after* hooks
  if (isDashboard) return null;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-soft">
      {/* Top band */}
      <div className="bg-bu-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-3">
            <div className="flex-shrink-0">
              <Link href="/" aria-label="BU CSE Home" className="block">
                <Image src="/download.png" alt="University Logo" width={56} height={56}
                       className="bg-white rounded-sm p-1 shadow-soft object-contain" />
              </Link>
            </div>
            <div className="pt-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Department of Computer Science &amp; Engineering
              </h1>
              <p className="text-2xl/7">University of Barishal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nav row */}
      <div className="border-b border-bu-200">
        <div className="max-w-7xl mx-auto h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left: mobile hamburger + desktop nav */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpen((s) => !s)}
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 border border-bu-200 text-bu-600 hover:bg-bu-50"
              aria-label="Toggle menu" aria-expanded={open}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6"
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {open
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>

            <nav className="hidden md:flex items-center gap-2 font-medium relative">
              {links.map((l) => (
                <div key={l.href} className="relative">
                  <Link
                    href={l.href}
                    className={`inline-block py-3 px-3 transition-colors ${
                      isActive(l.href) ? "text-bu-600 font-semibold" : "text-slate-900 hover:text-bu-600"
                    }`}
                  >
                    {l.label}
                  </Link>
                  <span className="pointer-events-none absolute left-1/2 -bottom-3 h-3.5 w-px -translate-x-1/2 bg-bu-400/90 md:block" />
                  {isActive(l.href) && (
                    <span className="pointer-events-none absolute left-1/2 -bottom-2 h-[3px] w-3/5 -translate-x-1/2 rounded-full bg-bu-400" />
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Right: avatar or login */}
          <div className="flex items-center">
            {!isReady || isLoading ? (
              <div className="h-10 w-24 rounded-lg bg-slate-200 animate-pulse" />
            ) : !user ? (
              <Link href="/login" className="px-3 py-2 rounded-lg bg-bu-400 text-black font-semibold hover:opacity-95">
                Log In
              </Link>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((s) => !s)}
                  aria-label="User menu" aria-expanded={menuOpen}
                  className="flex items-center gap-3 rounded-full focus:outline-none focus:ring-2 focus:ring-bu-400"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-bu-600 text-white font-semibold shadow-soft" title={user.name}>
                    {initials(user.name)}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-bu-200/60 bg-white text-slate-900 shadow-soft py-2" role="menu">
                    <div className="px-4 py-2 text-xs text-slate-500">
                      Signed in as
                      <div className="truncate font-medium text-slate-700">{user.name}</div>
                    </div>
                    <Link href="/profile" className="block px-4 py-2 text-sm hover:bg-bu-50 hover:text-bu-700" onClick={() => setMenuOpen(false)} role="menuitem">
                      View Profile
                    </Link>
                    <Link href={dashPath} className="block px-4 py-2 text-sm hover:bg-bu-50 hover:text-bu-700" onClick={() => setMenuOpen(false)} role="menuitem">
                      Dashboard
                    </Link>
                    <div className="my-2 h-px bg-slate-200" />
                    <button
                      onClick={() => { handleLogout(); }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      role="menuitem"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu sheet */}
        <div className={`md:hidden border-t border-bu-200 bg-white ${open ? "block" : "hidden"}`}>
          <div className="px-4 py-3 grid gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href}
                className={`block rounded-md px-3 py-2 transition ${isActive(l.href) ? "bg-bu-50 text-bu-600 font-semibold" : "text-slate-900 hover:bg-bu-50 hover:text-bu-600"}`}>
                {l.label}
              </Link>
            ))}
            {user && (
              <div className="mt-2 grid gap-1">
                <div className="flex items-center gap-2 px-2 py-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-bu-600 text-white font-semibold">
                    {initials(user.name)}
                  </span>
                  <div className="text-sm">
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-slate-500 text-xs uppercase">{user.role}</div>
                  </div>
                </div>
                <Link href="/profile" className="block rounded-md px-3 py-2 text-sm hover:bg-bu-50 hover:text-bu-700">
                  View Profile
                </Link>
                <Link href={dashPath} className="block rounded-md px-3 py-2 text-sm hover:bg-bu-50 hover:text-bu-700">
                  Dashboard
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
