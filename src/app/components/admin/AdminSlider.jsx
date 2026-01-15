"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/notices", label: "Notices" },
  { href: "/dashboard/admin/events", label: "Events" },
  { href: "/dashboard/admin/research", label: "Research" },
  { href: "/dashboard/admin/academics", label: "Academics" },
  { href: "/dashboard/admin/admissions", label: "Admissions" },
  { href: "/dashboard/admin/people", label: "Faculty & Staff" },
  { href: "/dashboard/admin/alumni", label: "Alumni" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const active = (href) => (href === "/dashboard/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="bg-bu-600 text-white">
      <div className="p-4 border-b border-white/10">
        <div className="text-lg font-bold">Admin Dashboard</div>
    <Link href='/'>    <div className="text-white/80 text-sm">BU CSE</div></Link>
      </div>
      <nav className="p-2 space-y-1">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={`block rounded-md px-3 py-2 text-sm transition ${
              active(it.href) ? "bg-white/15 font-semibold" : "hover:bg-white/10"
            }`}
          >
            {it.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
