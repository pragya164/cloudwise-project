"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Bookmark,
  Cloud,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

const ICONS: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  workload: SlidersHorizontal,
  cost: BarChart3,
  elasticity: Activity,
  scenarios: Bookmark,
  comparison: GitCompareArrows,
  methodology: BookOpen,
};

/**
 * Responsive dark-navy navigation sidebar for desktop, tablet, and mobile.
 * Highlights the active App Router route using usePathname().
 */
export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile / tablet top navigation bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#081126]/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-sm shadow-cyan-500/20">
            <Cloud className="h-4 w-4" />
          </span>
          <span>CloudWise</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="rounded-lg border border-slate-700/80 bg-[#0c162d] p-2 text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile backdrop overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel: slide-over drawer on mobile/tablet, fixed rail on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#081126] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* CloudWise branding */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20">
              <Cloud className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-slate-100">
                CloudWise
              </p>
              <p className="truncate text-[11px] text-cyan-300/80">
                Smart Workload Advisor
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="px-4 pt-4 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon];
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/30"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? "text-cyan-300"
                      : "text-slate-400 group-hover:text-cyan-300"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom rate-card badge */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-lg border border-slate-800 bg-[#0c162d] p-3">
            <p className="text-xs font-medium text-slate-200">
              Problem 2 · 25VA302
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Academic simulation powered by the fictional ABES Cloud rate card.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
