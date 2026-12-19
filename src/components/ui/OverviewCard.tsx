import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface OverviewCardProps {
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  statusLabel: string;
  icon: React.ReactNode;
}

/**
 * Reusable dashboard card linking to one core CloudWise workflow section.
 * Intentionally avoids fake metrics or placeholder statistics.
 */
export function OverviewCard({
  title,
  description,
  href,
  ctaLabel,
  statusLabel,
  icon,
}: OverviewCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#0c162d] p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:bg-[#101d3b] hover:shadow-lg hover:shadow-cyan-950/30">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
            {icon}
          </div>
          <span className="inline-flex items-center rounded-full border border-slate-700/80 bg-[#081126] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
            {statusLabel}
          </span>
        </div>

        <h2 className="mt-5 text-lg font-semibold tracking-tight text-slate-50 group-hover:text-cyan-200">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800/80">
        <Link
          href={href}
          className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
