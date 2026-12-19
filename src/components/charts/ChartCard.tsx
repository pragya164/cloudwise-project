interface ChartCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * Reusable responsive container card for upcoming Recharts visualizations.
 * Keeps chart headers, spacing, and dark-navy surfaces consistent across pages.
 */
export function ChartCard({ title, description, children }: ChartCardProps) {
  return (
    <section className="rounded-2xl border border-slate-800/80 bg-[#0c162d] p-5 shadow-sm sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-100">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        )}
      </div>
      <div className="min-h-[240px] w-full">{children}</div>
    </section>
  );
}
