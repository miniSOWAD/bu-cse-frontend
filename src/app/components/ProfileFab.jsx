"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function ProfileFab() {
  const user = useAuth((s) => s.user);
  const pathname = usePathname();

  // Only for logged-in + approved users
  if (!user || user.approved !== true) return null;

  // Optionally hide on some routes
  const HIDE_ON = ["/login", "/admin", "/payment/success", "/payment/cancel"];
  if (HIDE_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <Link
      href="/profile"
      className="fixed bottom-6 right-6 z-[70] inline-flex items-center gap-2
                 rounded-full bg-bu-600 text-white font-semibold px-5 py-3
                 shadow-soft hover:opacity-95"
      aria-label="Edit Profile"
      title="Edit Profile"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="opacity-90">
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Z" fill="currentColor"/>
      </svg>
      Edit Profile
    </Link>
  );
}
