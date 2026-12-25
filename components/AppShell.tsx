import type { ReactNode } from "react";

import DashboardNav from "@/components/dashboard/DashboardNav";

interface AppShellProps {
  userName: string;
  role: string;
  children: ReactNode;
  width?: "default" | "narrow";
}

export default function AppShell({
  userName,
  role,
  children,
  width = "default",
}: AppShellProps) {
  return (
    <main className="relative min-h-screen overflow-clip bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-violet-200/40 blur-3xl"
      />

      <div
        className={`relative mx-auto w-full ${
          width === "narrow" ? "max-w-4xl" : "max-w-7xl"
        }`}
      >
        <DashboardNav userName={userName} role={role} />

        {children}
      </div>
    </main>
  );
}
