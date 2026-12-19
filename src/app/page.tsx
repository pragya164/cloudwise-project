
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bookmark,
  GitCompareArrows,
  Info,
  SlidersHorizontal,
} from "lucide-react";
import { OverviewCard } from "@/components/ui/OverviewCard";
import {
  ABES_CLOUD_RATE_CARD,
  ADDITIONAL_COSTS,
  CURRENCY,
  IAAS_VM_TIER_LIST,
  ON_PREMISE_CONFIG,
  PAAS_CONFIG,
  RESERVED_IAAS_CONFIG,
  SAAS_CONFIG,
  SYSTEM_PARAMETERS,
} from "@/lib/config";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0c1a36] via-[#0c162d] to-[#081126] p-6 shadow-md sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
        />

        <div className="relative max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
              Problem 2 · 25VA302
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-700/80 bg-[#081126]/80 px-3 py-1 text-xs font-medium text-slate-300">
              {ABES_CLOUD_RATE_CARD.metadata.name} ({CURRENCY.code})
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            CloudWise – Smart Cloud Workload Advisor
          </h1>

          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            CloudWise helps startups evaluate their traffic and resource needs to
            choose the most suitable cloud service and deployment model—comparing
            IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise options with clear
            transparency and zero hidden assumptions.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/workload"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition hover:bg-cyan-300"
            >
              <span>Start Workload Input</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/methodology"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0c162d] px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              <BookOpen className="h-4 w-4" />
              <span>How We Decide</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core overview cards */}
      <section aria-labelledby="overview-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="overview-heading"
              className="text-lg font-semibold text-slate-100"
            >
              Core Workspace Modules
            </h2>
            <p className="text-sm text-slate-400">
              Navigate directly to each stage of the cloud advisory workflow.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <OverviewCard
            title="Workload Analysis"
            description="Define your startup's expected request rate, user count, storage, outbound data transfer, and traffic behavior before evaluating deployment options."
            href="/workload"
            ctaLabel="Open Workload Input"
            statusLabel="Input Stage"
            icon={<SlidersHorizontal className="h-5 w-5" />}
          />

          <OverviewCard
            title="Monthly Cost Estimation"
            description="Compare monthly cost breakdowns across IaaS VM tiers, Reserved IaaS, PaaS, SaaS, and On-Premise using the centralized ABES Cloud rate card."
            href="/cost-comparison"
            ctaLabel="Open Cost Comparison"
            statusLabel="Calculator Ready"
            icon={<BarChart3 className="h-5 w-5" />}
          />

          <OverviewCard
            title="Elasticity Simulation"
            description="Explore how scaling behavior, target utilization, minimum instances, and scale-up delay affect capacity and hourly spending over changing demand."
            href="/elasticity"
            ctaLabel="Open Elasticity Simulator"
            statusLabel="Simulator Ready"
            icon={<Activity className="h-5 w-5" />}
          />

          <OverviewCard
            title="Saved Scenarios"
            description="Save workload profiles and evaluation results in your browser's local storage so you can revisit and compare alternatives."
            href="/scenarios"
            ctaLabel="Open Saved Scenarios"
            statusLabel="Local Storage Ready"
            icon={<Bookmark className="h-5 w-5" />}
          />
        </div>
      </section>

      {/* Secondary workflow links */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/scenario-comparison"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-[#0c162d] p-5 transition hover:border-blue-500/40 hover:bg-[#101d3b]"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/25">
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-200">
                Scenario Comparison
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Compare two or more saved workload scenarios side by side.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
        </Link>

        <Link
          href="/methodology"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-[#0c162d] p-5 transition hover:border-cyan-500/40 hover:bg-[#101d3b]"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/25">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-200">
                How We Decide
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Review the assumptions, formulas, and recommendation rules.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
        </Link>
      </section>

      {/* ABES Cloud fictional rate card */}
      <section className="rounded-2xl border border-cyan-500/20 bg-[#0b152a] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
            <Info className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                Pricing Basis: {ABES_CLOUD_RATE_CARD.metadata.name}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                All estimates and simulations in CloudWise use the fictional{" "}
                <span className="font-medium text-slate-200">ABES Cloud</span>{" "}
                rate card in Indian Rupees ({CURRENCY.symbol} {CURRENCY.code}),
                loaded directly from{" "}
                <code className="rounded bg-[#081126] px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                  src/lib/config.ts
                </code>
                . No live third-party cloud provider bills or fake calculations
                are shown.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-800/90 bg-[#081126] p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Billing Window
                </p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {SYSTEM_PARAMETERS.monthDurationDays} days ·{" "}
                  {SYSTEM_PARAMETERS.billingHoursPerMonth} hrs
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#081126] p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Target Utilization
                </p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  {SYSTEM_PARAMETERS.targetUtilizationPercent}% per instance
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#081126] p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Scaling Rules
                </p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  Min {SYSTEM_PARAMETERS.minInstancesPerHour} ·{" "}
                  {SYSTEM_PARAMETERS.scaleUpDelayHours} hr delay
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#081126] p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                  Models Covered
                </p>
                <p className="mt-1 text-sm font-medium text-slate-200">
                  IaaS ({IAAS_VM_TIER_LIST.length} tiers), Reserved (
                  {RESERVED_IAAS_CONFIG.discountPercent}% off), {PAAS_CONFIG.name}
                  , {SAAS_CONFIG.name}, {ON_PREMISE_CONFIG.name}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Metered add-ons configured: Storage at {CURRENCY.symbol}
              {ADDITIONAL_COSTS.storagePerGbPerMonthInr}/GB/month and data
              transfer out at {CURRENCY.symbol}
              {ADDITIONAL_COSTS.dataTransferOutPerGbInr}/GB.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
