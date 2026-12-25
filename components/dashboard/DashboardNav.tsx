"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Brand from "@/components/Brand";
import LogoutButton from "@/components/LogoutButton";

interface DashboardNavProps {
  userName: string;
  role: string;
}

export default function DashboardNav({ userName, role }: DashboardNavProps) {
  const pathname = usePathname();

  const links = [
    { label: "Sales Overview", href: "/" },
    { label: "Products", href: "/products" },
  ];

  const initial = userName.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-3 z-30 mb-7">
      <nav
        aria-label="Main navigation"
        className="rounded-2xl border border-white/80 bg-white/85 px-3 py-3 shadow-sm shadow-slate-200/60 backdrop-blur-xl sm:px-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Brand />

            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/80 p-1">
              {links.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href ||
                      pathname.startsWith(`${link.href}/`);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-white text-indigo-700 shadow-sm shadow-slate-200/70 ring-1 ring-slate-200"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-semibold text-white shadow-sm shadow-indigo-200">
                {initial}
              </span>

              <div className="min-w-0">
                <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
                  {userName}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  {role}
                </p>
              </div>
            </div>

            <LogoutButton />
          </div>
        </div>
      </nav>
    </header>
  );
}
