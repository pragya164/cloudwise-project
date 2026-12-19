"use client";

import { useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Save,
  Server,
} from "lucide-react";
import {
  HOUR_LABELS,
  TRAFFIC_HOURS_COUNT,
  TRAFFIC_TEMPLATES,
  createEmptyTrafficPattern,
  getTemplateTrafficCopy,
} from "@/lib/traffic-templates";
import {
  parseNumericInput,
  validateWorkloadInput,
  type WorkloadFieldErrors,
} from "@/lib/validators";
import {
  WORKLOAD_STORAGE_KEY,
  clearSubmittedWorkload,
  loadSubmittedWorkload,
  saveSubmittedWorkload,
} from "@/lib/workload-storage";
import type { TrafficTemplateId, WorkloadInput } from "@/types";

/** Create empty string errors array for all 24 hours. */
function createEmptyHourlyErrors(): Array<string | undefined> {
  return Array.from({ length: TRAFFIC_HOURS_COUNT }, () => undefined);
}

/** Empty initial error state. */
const EMPTY_ERRORS: WorkloadFieldErrors = {
  hourlyTrafficRps: createEmptyHourlyErrors(),
};

/** Small helper to format a boolean flag as Yes / No. */
function formatYesNo(value: boolean): string {
  return value ? "Yes" : "No";
}

/** Human-readable name for a selected traffic template. */
function getTemplateLabel(id: TrafficTemplateId): string {
  return TRAFFIC_TEMPLATES.find((t) => t.id === id)?.name ?? "Custom traffic pattern";
}

/** Subscribe helper for reading the saved workload safely across tabs/hydration. */
function subscribeToWorkloadStorage(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === WORKLOAD_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

/** Cached client snapshot so useSyncExternalStore receives a stable reference. */
let cachedRawSnapshot: string | null = null;
let cachedParsedSnapshot: WorkloadInput | null = null;

function getWorkloadSnapshot(): WorkloadInput | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(WORKLOAD_STORAGE_KEY);
    if (raw === cachedRawSnapshot) {
      return cachedParsedSnapshot;
    }
    cachedRawSnapshot = raw;
    cachedParsedSnapshot = loadSubmittedWorkload();
    return cachedParsedSnapshot;
  } catch {
    return null;
  }
}

/**
 * Interactive Workload Input Form for CloudWise (`/workload`).
 *
 * Captures:
 * 1. Startup/application details and deployment constraints
 * 2. Complete 24-hour traffic pattern (00:00 to 23:00) in requests per second
 *
 * Validated submissions are stored as a structured WorkloadInput object so
 * future cost calculation, recommendation, and elasticity modules can reuse them.
 */
export function WorkloadInputForm() {
  // Section 1 state (numeric inputs kept as strings so typing/clearing stays smooth)
  const [applicationName, setApplicationName] = useState("");
  const [expectedUsers, setExpectedUsers] = useState("");
  const [storageGb, setStorageGb] = useState("");
  const [monthlyDataTransferOutGb, setMonthlyDataTransferOutGb] = useState("");
  const [requiresOsLevelControl, setRequiresOsLevelControl] = useState(false);
  const [mustKeepDataOnCampus, setMustKeepDataOnCampus] = useState(false);

  // Section 2 state (24 hourly traffic values as strings, indexed 0..23)
  const [trafficTemplate, setTrafficTemplate] =
    useState<TrafficTemplateId>("custom");
  const [hourlyTrafficInputs, setHourlyTrafficInputs] = useState<string[]>(() =>
    createEmptyTrafficPattern().map(String)
  );

  // Validation and submission feedback
  const [errors, setErrors] = useState<WorkloadFieldErrors>(EMPTY_ERRORS);
  const [hasFormError, setHasFormError] = useState(false);
  const [justSubmittedWorkload, setJustSubmittedWorkload] =
    useState<WorkloadInput | null>(null);

  // Hydrate previously saved workload safely without SSR mismatch or effect setState
  const storedWorkload = useSyncExternalStore(
    subscribeToWorkloadStorage,
    getWorkloadSnapshot,
    () => null
  );

  const displayedWorkload = justSubmittedWorkload ?? storedWorkload;

  /** Apply a traffic template and automatically fill all 24 hourly inputs. */
  function handleSelectTemplate(templateId: TrafficTemplateId) {
    setTrafficTemplate(templateId);
    setHasFormError(false);

    if (templateId === "college-erp" || templateId === "food-delivery") {
      const filled = getTemplateTrafficCopy(templateId);
      setHourlyTrafficInputs(filled.map(String));
      // Clear previous hourly validation errors once a valid template fills them
      setErrors((prev) => ({
        ...prev,
        hourlyTrafficSummary: undefined,
        hourlyTrafficRps: createEmptyHourlyErrors(),
      }));
    }
  }

  /** Clear all 24 hourly traffic inputs to 0 for a fresh custom pattern. */
  function handleClearHoursToZero() {
    setTrafficTemplate("custom");
    setHourlyTrafficInputs(createEmptyTrafficPattern().map(String));
    setErrors((prev) => ({
      ...prev,
      hourlyTrafficSummary: undefined,
      hourlyTrafficRps: createEmptyHourlyErrors(),
    }));
  }

  /** Update one individual hour (0..23) without losing any of the other 23 values. */
  function handleHourlyValueChange(hourIndex: number, value: string) {
    setHourlyTrafficInputs((prev) => {
      const next = [...prev];
      next[hourIndex] = value;
      return next;
    });

    // Clear the inline error for this hour once the user starts editing it
    if (errors.hourlyTrafficRps[hourIndex]) {
      setErrors((prev) => {
        const nextHourly = [...prev.hourlyTrafficRps];
        nextHourly[hourIndex] = undefined;
        return {
          ...prev,
          hourlyTrafficRps: nextHourly,
          hourlyTrafficSummary: nextHourly.some(Boolean)
            ? prev.hourlyTrafficSummary
            : undefined,
        };
      });
    }
  }

  /** Validate all fields with Zod and save structured WorkloadInput on success. */
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const candidate = {
      applicationName,
      expectedUsers: parseNumericInput(expectedUsers),
      storageGb: parseNumericInput(storageGb),
      monthlyDataTransferOutGb: parseNumericInput(monthlyDataTransferOutGb),
      requiresOsLevelControl,
      mustKeepDataOnCampus,
      trafficTemplate,
      hourlyTrafficRps: hourlyTrafficInputs.map(parseNumericInput),
    };

    const result = validateWorkloadInput(candidate);

    if (!result.success) {
      setErrors(result.errors);
      setHasFormError(true);
      setJustSubmittedWorkload(null);
      return;
    }

    // Valid submission: store the exact structured object with all 24 values preserved
    setErrors(EMPTY_ERRORS);
    setHasFormError(false);
    setJustSubmittedWorkload(result.data);
    cachedRawSnapshot = JSON.stringify(result.data);
    cachedParsedSnapshot = result.data;
    saveSubmittedWorkload(result.data);
  }

  /** Reset the entire form and clear any saved workload or validation messages. */
  function handleReset() {
    setApplicationName("");
    setExpectedUsers("");
    setStorageGb("");
    setMonthlyDataTransferOutGb("");
    setRequiresOsLevelControl(false);
    setMustKeepDataOnCampus(false);
    setTrafficTemplate("custom");
    setHourlyTrafficInputs(createEmptyTrafficPattern().map(String));
    setErrors(EMPTY_ERRORS);
    setHasFormError(false);
    setJustSubmittedWorkload(null);
    cachedRawSnapshot = null;
    cachedParsedSnapshot = null;
    clearSubmittedWorkload();
  }

  /** Load an existing submitted workload back into the form for easy editing. */
  function handleLoadIntoForm(workload: WorkloadInput) {
    setApplicationName(workload.applicationName);
    setExpectedUsers(String(workload.expectedUsers));
    setStorageGb(String(workload.storageGb));
    setMonthlyDataTransferOutGb(String(workload.monthlyDataTransferOutGb));
    setRequiresOsLevelControl(workload.requiresOsLevelControl);
    setMustKeepDataOnCampus(workload.mustKeepDataOnCampus);
    setTrafficTemplate(workload.trafficTemplate);
    setHourlyTrafficInputs(workload.hourlyTrafficRps.map(String));
    setErrors(EMPTY_ERRORS);
    setHasFormError(false);
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Global validation alert */}
        {hasFormError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold text-rose-100">
                Please fix the highlighted fields before submitting.
              </p>
              <p className="mt-1 text-rose-200/90">
                Submission is blocked until all workload fields and all 24
                hourly traffic values are valid.
              </p>
            </div>
          </div>
        )}

        {/* Section 1: Workload Information */}
        <section className="rounded-2xl border border-slate-800/80 bg-[#0c162d] p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-start gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                1. Workload Information
              </h2>
              <p className="mt-0.5 text-sm text-slate-400">
                Describe your application scale, storage, outbound transfer, and
                control or compliance constraints.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Application / Startup Name */}
            <div className="md:col-span-2">
              <label
                htmlFor="applicationName"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Application / Startup Name{" "}
                <span className="text-cyan-400">*</span>
              </label>
              <input
                id="applicationName"
                name="applicationName"
                type="text"
                value={applicationName}
                onChange={(e) => {
                  setApplicationName(e.target.value);
                  if (errors.applicationName) {
                    setErrors((prev) => ({ ...prev, applicationName: undefined }));
                  }
                }}
                placeholder="e.g., CampusConnect ERP"
                aria-invalid={Boolean(errors.applicationName)}
                aria-describedby={
                  errors.applicationName ? "applicationName-error" : undefined
                }
                className={`w-full rounded-xl border bg-[#081126] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition outline-none focus:ring-2 ${
                  errors.applicationName
                    ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/30"
                    : "border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-500/25"
                }`}
              />
              {errors.applicationName && (
                <p
                  id="applicationName-error"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.applicationName}
                </p>
              )}
            </div>

            {/* Expected Number of Users */}
            <div>
              <label
                htmlFor="expectedUsers"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Expected Number of Users{" "}
                <span className="text-cyan-400">*</span>
              </label>
              <input
                id="expectedUsers"
                name="expectedUsers"
                type="number"
                inputMode="numeric"
                step="1"
                value={expectedUsers}
                onChange={(e) => {
                  setExpectedUsers(e.target.value);
                  if (errors.expectedUsers) {
                    setErrors((prev) => ({ ...prev, expectedUsers: undefined }));
                  }
                }}
                placeholder="Must be greater than 0"
                aria-invalid={Boolean(errors.expectedUsers)}
                aria-describedby={
                  errors.expectedUsers ? "expectedUsers-error" : undefined
                }
                className={`w-full rounded-xl border bg-[#081126] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition outline-none focus:ring-2 ${
                  errors.expectedUsers
                    ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/30"
                    : "border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-500/25"
                }`}
              />
              {errors.expectedUsers && (
                <p
                  id="expectedUsers-error"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.expectedUsers}
                </p>
              )}
            </div>

            {/* Storage Required (GB) */}
            <div>
              <label
                htmlFor="storageGb"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Storage Required (GB) <span className="text-cyan-400">*</span>
              </label>
              <input
                id="storageGb"
                name="storageGb"
                type="number"
                inputMode="decimal"
                step="any"
                value={storageGb}
                onChange={(e) => {
                  setStorageGb(e.target.value);
                  if (errors.storageGb) {
                    setErrors((prev) => ({ ...prev, storageGb: undefined }));
                  }
                }}
                placeholder="0 or greater"
                aria-invalid={Boolean(errors.storageGb)}
                aria-describedby={
                  errors.storageGb ? "storageGb-error" : undefined
                }
                className={`w-full rounded-xl border bg-[#081126] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition outline-none focus:ring-2 ${
                  errors.storageGb
                    ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/30"
                    : "border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-500/25"
                }`}
              />
              {errors.storageGb && (
                <p id="storageGb-error" className="mt-1.5 text-xs text-rose-400">
                  {errors.storageGb}
                </p>
              )}
            </div>

            {/* Monthly Data Transfer Out (GB) */}
            <div className="md:col-span-2 md:max-w-[calc(50%-0.625rem)]">
              <label
                htmlFor="monthlyDataTransferOutGb"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Monthly Data Transfer Out (GB){" "}
                <span className="text-cyan-400">*</span>
              </label>
              <input
                id="monthlyDataTransferOutGb"
                name="monthlyDataTransferOutGb"
                type="number"
                inputMode="decimal"
                step="any"
                value={monthlyDataTransferOutGb}
                onChange={(e) => {
                  setMonthlyDataTransferOutGb(e.target.value);
                  if (errors.monthlyDataTransferOutGb) {
                    setErrors((prev) => ({
                      ...prev,
                      monthlyDataTransferOutGb: undefined,
                    }));
                  }
                }}
                placeholder="0 or greater"
                aria-invalid={Boolean(errors.monthlyDataTransferOutGb)}
                aria-describedby={
                  errors.monthlyDataTransferOutGb
                    ? "monthlyDataTransferOutGb-error"
                    : undefined
                }
                className={`w-full rounded-xl border bg-[#081126] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition outline-none focus:ring-2 ${
                  errors.monthlyDataTransferOutGb
                    ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/30"
                    : "border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-500/25"
                }`}
              />
              {errors.monthlyDataTransferOutGb && (
                <p
                  id="monthlyDataTransferOutGb-error"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.monthlyDataTransferOutGb}
                </p>
              )}
            </div>

            {/* Boolean constraint 1: OS-level control */}
            <fieldset className="rounded-xl border border-slate-800 bg-[#081126] p-4">
              <legend className="px-1 text-sm font-medium text-slate-200">
                Does the application require OS-level control?
              </legend>
              <div className="mt-3 flex gap-3">
                {[
                  { label: "Yes", value: true },
                  { label: "No", value: false },
                ].map((option) => {
                  const selected = requiresOsLevelControl === option.value;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => setRequiresOsLevelControl(option.value)}
                      aria-pressed={selected}
                      className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-200 ring-1 ring-inset ring-cyan-400/30"
                          : "border-slate-700/80 bg-[#0c162d] text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {errors.requiresOsLevelControl && (
                <p className="mt-2 text-xs text-rose-400">
                  {errors.requiresOsLevelControl}
                </p>
              )}
            </fieldset>

            {/* Boolean constraint 2: Data on campus */}
            <fieldset className="rounded-xl border border-slate-800 bg-[#081126] p-4">
              <legend className="px-1 text-sm font-medium text-slate-200">
                Must the data stay on campus?
              </legend>
              <div className="mt-3 flex gap-3">
                {[
                  { label: "Yes", value: true },
                  { label: "No", value: false },
                ].map((option) => {
                  const selected = mustKeepDataOnCampus === option.value;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => setMustKeepDataOnCampus(option.value)}
                      aria-pressed={selected}
                      className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-200 ring-1 ring-inset ring-cyan-400/30"
                          : "border-slate-700/80 bg-[#0c162d] text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {errors.mustKeepDataOnCampus && (
                <p className="mt-2 text-xs text-rose-400">
                  {errors.mustKeepDataOnCampus}
                </p>
              )}
            </fieldset>
          </div>
        </section>

        {/* Section 2: 24-Hour Traffic Pattern */}
        <section className="rounded-2xl border border-slate-800/80 bg-[#0c162d] p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-100">
                  2. 24-Hour Traffic Pattern
                </h2>
                <p className="mt-0.5 text-sm text-slate-400">
                  Enter traffic for every hour from{" "}
                  <span className="font-mono text-slate-200">00:00</span> to{" "}
                  <span className="font-mono text-slate-200">23:00</span>. All
                  values are measured in{" "}
                  <span className="font-semibold text-cyan-300">
                    requests per second (RPS)
                  </span>
                  .
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClearHoursToZero}
              className="self-start rounded-lg border border-slate-700/80 bg-[#081126] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-200"
            >
              Set all hours to 0
            </button>
          </div>

          {/* Template selector */}
          <div className="mb-6 grid gap-3 md:grid-cols-3">
            {TRAFFIC_TEMPLATES.map((template) => {
              const selected = trafficTemplate === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleSelectTemplate(template.id)}
                  aria-pressed={selected}
                  className={`rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-cyan-400 bg-cyan-500/10 ring-1 ring-inset ring-cyan-400/30"
                      : "border-slate-800 bg-[#081126] hover:border-slate-600"
                  }`}
                >
                  <p
                    className={`text-sm font-semibold ${
                      selected ? "text-cyan-200" : "text-slate-100"
                    }`}
                  >
                    {template.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {template.description}
                  </p>
                </button>
              );
            })}
          </div>

          <p className="mb-4 text-xs text-slate-400">
            Tip: Selecting <strong className="text-slate-200">College ERP</strong>{" "}
            or <strong className="text-slate-200">Food Delivery</strong> fills
            all 24 hourly values automatically. You can edit any individual hour
            below afterward.
          </p>

          {errors.hourlyTrafficSummary && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {errors.hourlyTrafficSummary}
            </div>
          )}

          {/* 24 hourly inputs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {HOUR_LABELS.map((label, hourIndex) => {
              const hourError = errors.hourlyTrafficRps[hourIndex];
              const inputId = `traffic-hour-${hourIndex}`;
              return (
                <div
                  key={label}
                  className={`rounded-xl border p-2.5 transition ${
                    hourError
                      ? "border-rose-500/70 bg-rose-950/20"
                      : "border-slate-800 bg-[#081126]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor={inputId}
                      className="font-mono text-xs font-medium text-cyan-200"
                    >
                      {label}
                    </label>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">
                      RPS
                    </span>
                  </div>
                  <input
                    id={inputId}
                    name={inputId}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={hourlyTrafficInputs[hourIndex]}
                    onChange={(e) =>
                      handleHourlyValueChange(hourIndex, e.target.value)
                    }
                    aria-label={`Traffic at ${label} in requests per second`}
                    aria-invalid={Boolean(hourError)}
                    className={`w-full rounded-lg border bg-[#0c162d] px-2.5 py-1.5 font-mono text-sm text-slate-100 outline-none focus:ring-2 ${
                      hourError
                        ? "border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/30"
                        : "border-slate-700/80 focus:border-cyan-400 focus:ring-cyan-500/25"
                    }`}
                  />
                  {hourError && (
                    <p className="mt-1 text-[11px] leading-tight text-rose-400">
                      {hourError}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#0c162d] px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition hover:bg-cyan-300"
          >
            <Save className="h-4 w-4" />
            <span>Submit Workload</span>
          </button>
        </div>
      </form>

      {/* Success Banner & Saved Structured Workload Verification */}
      {displayedWorkload && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-emerald-500/30 bg-[#0b1829] p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-base font-semibold text-emerald-200">
                  {justSubmittedWorkload
                    ? "Workload submitted successfully!"
                    : "Previously saved workload loaded"}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Stored as a structured{" "}
                  <code className="rounded bg-[#081126] px-1.5 py-0.5 font-mono text-xs text-cyan-200">
                    WorkloadInput
                  </code>{" "}
                  object with all{" "}
                  <span className="font-semibold text-white">
                    {displayedWorkload.hourlyTrafficRps.length} hourly traffic
                    values
                  </span>{" "}
                  preserved (ready for upcoming Cost Comparison, Recommendation,
                  and Elasticity stages).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLoadIntoForm(displayedWorkload)}
              className="self-start rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/20"
            >
              Load into form
            </button>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                Application / Startup Name
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {displayedWorkload.applicationName}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                Expected Users
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {displayedWorkload.expectedUsers}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                Storage Required
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {displayedWorkload.storageGb} GB
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                Monthly Data Transfer Out
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {displayedWorkload.monthlyDataTransferOutGb} GB
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                OS-Level Control
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {formatYesNo(displayedWorkload.requiresOsLevelControl)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#081126] p-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">
                Keep Data On Campus
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-100">
                {formatYesNo(displayedWorkload.mustKeepDataOnCampus)}
              </dd>
            </div>
          </dl>

          {/* Display all 24 preserved hourly traffic values */}
          <div className="mt-5">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Preserved 24-Hour Traffic Pattern (RPS) —{" "}
              {getTemplateLabel(displayedWorkload.trafficTemplate)}
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
              {displayedWorkload.hourlyTrafficRps.map((rps, hourIndex) => (
                <div
                  key={HOUR_LABELS[hourIndex]}
                  className="rounded-lg border border-slate-800 bg-[#081126] px-2.5 py-2 text-center"
                >
                  <p className="font-mono text-[10px] text-slate-500">
                    {HOUR_LABELS[hourIndex]}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-cyan-300">
                    {rps}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
