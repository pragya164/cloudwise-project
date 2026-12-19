import { Construction } from "lucide-react";

interface SectionPlaceholderProps {
  title: string;
  summary: string;
  plannedItems: string[];
  relatedFiles?: string[];
}

/**
 * Clean placeholder card displayed on routes whose features have not been built yet.
 * Avoids fake metrics, mock calculations, or hardcoded results.
 */
export function SectionPlaceholder({
  title,
  summary,
  plannedItems,
  relatedFiles,
}: SectionPlaceholderProps) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-700/80 bg-[#0c162d] p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
          <Construction className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          <p className="text-sm leading-relaxed text-slate-400">{summary}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Planned Functionality
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {plannedItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {relatedFiles && relatedFiles.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Prepared Modules
            </h3>
            <ul className="mt-3 space-y-2">
              {relatedFiles.map((file) => (
                <li key={file}>
                  <code className="rounded-md border border-slate-700/70 bg-[#081126] px-2.5 py-1 font-mono text-xs text-cyan-200">
                    {file}
                  </code>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
