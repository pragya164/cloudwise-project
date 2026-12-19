import { Suspense } from "react";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Shared responsive dark-navy layout shell wrapping all CloudWise pages.
 * Renders a sticky sidebar rail on desktop and a collapsible drawer on mobile/tablet.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#060d1f] text-slate-100 lg:flex-row">
      <Suspense
        fallback={
          <div className="h-14 w-full shrink-0 border-b border-slate-800/80 bg-[#081126] lg:h-screen lg:w-64 lg:border-r lg:border-b-0" />
        }
      >
        <Sidebar />
      </Suspense>

      <main className="relative flex-1 overflow-x-hidden">
        {/* Subtle atmospheric cyan/blue glow for a modern cloud console look */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.12),_rgba(59,130,246,0.06)_40%,_transparent_75%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
