import { useMemo, useState } from "react";
import {
  Briefcase,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Scale,
  Vote,
} from "lucide-react";
import { formatWhen } from "@/components/laps/format";
import type { ElectionPosition, ElectionRequirements } from "@/types";
import { cn } from "@/lib/utils";
import { fromLocalInput } from "./helpers";

const ELIGIBILITY_PAGE_SIZE = 6;
const OFFICES_PAGE_SIZE = 4;

export default function LivePreview({
  title,
  description,
  positions,
  requirements,
  allowRegistration,
  allowSelfVote,
  registerStartAt,
  registerEndAt,
  startAt,
  endAt,
}: {
  title: string;
  description: string;
  positions: ElectionPosition[];
  requirements: ElectionRequirements;
  allowRegistration: boolean;
  allowSelfVote: boolean;
  registerStartAt: string;
  registerEndAt: string;
  startAt: string;
  endAt: string;
}) {
  const gates = useMemo(() => {
    const items: { label: string; on: boolean }[] = [
      { label: "Self-registration", on: allowRegistration },
      { label: "Paid dues", on: requirements.requirePaidDues },
      { label: "Confirmed matric", on: requirements.requireConfirmedMatric },
      {
        label: "Active membership",
        on: Boolean(requirements.requireActiveMembership),
      },
      { label: "Not banned", on: Boolean(requirements.requireNotBanned) },
      { label: "Phone on file", on: Boolean(requirements.requirePhone) },
      {
        label: "Verified email",
        on: Boolean(requirements.requireEmailVerified),
      },
      {
        label: "Manifesto required",
        on: Boolean(requirements.requireManifesto),
      },
      { label: "Photo required", on: Boolean(requirements.requirePhoto) },
      {
        label:
          requirements.academicLevels.length > 0
            ? `Levels: ${requirements.academicLevels.join(", ")}`
            : "All years allowed",
        on: true,
      },
    ];
    if (requirements.allowedGenders?.length) {
      items.push({
        label: `Gender: ${requirements.allowedGenders.join(", ")}`,
        on: true,
      });
    }
    if (requirements.minCgpa != null || requirements.maxCgpa != null) {
      items.push({
        label: `CGPA ${[
          requirements.minCgpa != null ? `≥ ${requirements.minCgpa}` : null,
          requirements.maxCgpa != null ? `≤ ${requirements.maxCgpa}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}`,
        on: true,
      });
    }
    if (requirements.maxCandidatesPerPosition) {
      items.push({
        label: `Max ${requirements.maxCandidatesPerPosition}/office`,
        on: true,
      });
    }
    for (const rule of requirements.customRules ?? []) {
      items.push({ label: rule, on: true });
    }
    return items;
  }, [allowRegistration, requirements]);

  const activeGates = gates.filter((gate) => gate.on);
  const [gatePage, setGatePage] = useState(0);
  const [officePage, setOfficePage] = useState(0);

  const gatePageCount = Math.max(
    1,
    Math.ceil(gates.length / ELIGIBILITY_PAGE_SIZE),
  );
  const safeGatePage = Math.min(gatePage, gatePageCount - 1);
  const pagedGates = gates.slice(
    safeGatePage * ELIGIBILITY_PAGE_SIZE,
    safeGatePage * ELIGIBILITY_PAGE_SIZE + ELIGIBILITY_PAGE_SIZE,
  );

  const officePageCount = Math.max(
    1,
    Math.ceil(positions.length / OFFICES_PAGE_SIZE),
  );
  const safeOfficePage = Math.min(officePage, officePageCount - 1);
  const pagedOffices = positions.slice(
    safeOfficePage * OFFICES_PAGE_SIZE,
    safeOfficePage * OFFICES_PAGE_SIZE + OFFICES_PAGE_SIZE,
  );

  const displayTitle = title.trim() || "Untitled election";
  const displayDescription =
    description.trim() ||
    "Students will see your description and eligibility checklist here.";

  const registerLabel =
    registerStartAt || registerEndAt
      ? `${registerStartAt ? formatWhen(fromLocalInput(registerStartAt)) : "open"} → ${registerEndAt ? formatWhen(fromLocalInput(registerEndAt)) : "open-ended"}`
      : "Open with registration";
  const voteLabel =
    startAt || endAt
      ? `${startAt ? formatWhen(fromLocalInput(startAt)) : "open"} → ${endAt ? formatWhen(fromLocalInput(endAt)) : "open-ended"}`
      : "Uses open/close status";

  return (
    <div className="election-rise relative w-full min-w-0 pt-3">
      {/* Soft stacked depth — no color wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-5 top-0 h-9 rounded-[26px] bg-[#F4F6F9] dark:bg-white/4 sm:inset-x-8"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-2.5 top-1.5 h-9 rounded-[26px] bg-[#EEF1F5] dark:bg-white/6 sm:inset-x-4"
      />

      <article className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_18px_48px_-28px_rgba(15,23,42,0.35)] dark:bg-card">
        {/* Editorial header — flat white, navy accent rule */}
        <div className="px-5 pt-5 sm:px-8 sm:pt-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-1.5 shrink-0 rounded-full bg-[#012360] dark:bg-blue-300" />
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Live preview · Physiotherapy
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#F4F6F9] px-2.5 py-1 text-[10px] font-semibold text-[#012360] dark:bg-white/10 dark:text-blue-100">
              Draft
            </span>
          </div>

          <div className="mt-6 flex items-start gap-4 sm:mt-7">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#012360]/[0.07] text-[#012360] dark:bg-white/10 dark:text-blue-100 sm:size-14">
              <Vote className="size-6 sm:size-7" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[1.55rem] font-semibold leading-tight tracking-tight text-foreground sm:text-[1.85rem]">
                {displayTitle}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {displayDescription}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-b border-[#EEF1F5] pb-5 dark:border-white/10">
            <span className="rounded-full bg-[#F4F6F9] px-3 py-1.5 text-[11px] font-semibold text-foreground dark:bg-white/10">
              {positions.length} office{positions.length === 1 ? "" : "s"}
            </span>
            <span className="rounded-full bg-[#F4F6F9] px-3 py-1.5 text-[11px] font-semibold text-foreground dark:bg-white/10">
              {activeGates.length} gate{activeGates.length === 1 ? "" : "s"}
            </span>
            <span className="rounded-full bg-[#F4F6F9] px-3 py-1.5 text-[11px] font-semibold text-foreground dark:bg-white/10">
              Self-vote {allowSelfVote ? "on" : "off"}
            </span>
          </div>
        </div>

        <div className="px-5 pb-7 pt-1 sm:px-8 sm:pb-8">
          <div className="overflow-hidden rounded-[22px] bg-[#F4F6F9]/80 dark:bg-white/3">
            <div className="grid min-w-0 divide-y divide-[#E6EAF0] dark:divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {/* Offices — paginate when the list grows */}
              <section className="flex min-w-0 flex-col p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-white text-primary dark:border-white/15 dark:bg-white/5">
                      <Briefcase className="size-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#012360] dark:text-white">
                        Offices
                      </p>
                      <p className="text-[10px] text-primary/55 dark:text-slate-400">
                        {positions.length} listed
                      </p>
                    </div>
                  </div>
                  {officePageCount > 1 ? (
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        aria-label="Previous offices page"
                        disabled={safeOfficePage === 0}
                        onClick={() =>
                          setOfficePage((page) => Math.max(0, page - 1))
                        }
                        className="flex size-7 items-center justify-center rounded-full border border-primary/15 bg-white text-primary disabled:opacity-35 dark:border-white/15 dark:bg-white/5"
                      >
                        <ChevronLeft className="size-3.5" strokeWidth={2.5} />
                      </button>
                      <span className="min-w-9 text-center text-[10px] font-semibold tabular-nums text-[#012360] dark:text-slate-200">
                        {safeOfficePage + 1}/{officePageCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Next offices page"
                        disabled={safeOfficePage >= officePageCount - 1}
                        onClick={() =>
                          setOfficePage((page) =>
                            Math.min(officePageCount - 1, page + 1),
                          )
                        }
                        className="flex size-7 items-center justify-center rounded-full border border-primary/15 bg-white text-primary disabled:opacity-35 dark:border-white/15 dark:bg-white/5"
                      >
                        <ChevronRight className="size-3.5" strokeWidth={2.5} />
                      </button>
                    </div>
                  ) : null}
                </div>
                {positions.length === 0 ? (
                  <p className="text-sm text-slate-500">Add at least one office.</p>
                ) : (
                  <>
                    <ul className="space-y-2">
                      {pagedOffices.map((position) => (
                        <li
                          key={position.name}
                          className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-sm font-medium text-[#012360] shadow-sm ring-1 ring-primary/10 dark:bg-white/5 dark:text-slate-100 dark:ring-white/10"
                        >
                          <Circle
                            className="size-4 shrink-0 text-primary/35 dark:text-slate-500"
                            strokeWidth={2}
                          />
                          <span className="min-w-0 flex-1 wrap-break-word">
                            {position.name}
                            {position.seats > 1
                              ? ` · ${position.seats} seats`
                              : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {officePageCount > 1 ? (
                      <div className="mt-3 flex justify-center gap-1">
                        {Array.from({ length: officePageCount }, (_, index) => (
                          <button
                            key={index}
                            type="button"
                            aria-label={`Offices page ${index + 1}`}
                            onClick={() => setOfficePage(index)}
                            className={cn(
                              "size-1.5 rounded-full transition",
                              index === safeOfficePage
                                ? "bg-primary"
                                : "bg-primary/20 hover:bg-primary/40",
                            )}
                          />
                        ))}
                      </div>
                    ) : null}
                  </>
                )}
              </section>

              {/* Eligibility — compact chips + pagination */}
              <section className="flex min-w-0 flex-col p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-white text-primary dark:border-white/15 dark:bg-white/5">
                      <Scale className="size-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#012360] dark:text-white">
                        Eligibility
                      </p>
                      <p className="text-[10px] text-primary/55 dark:text-slate-400">
                        {activeGates.length}/{gates.length} active
                      </p>
                    </div>
                  </div>
                  {gatePageCount > 1 ? (
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        aria-label="Previous eligibility page"
                        disabled={safeGatePage === 0}
                        onClick={() =>
                          setGatePage((page) => Math.max(0, page - 1))
                        }
                        className="flex size-7 items-center justify-center rounded-full border border-primary/15 bg-white text-primary disabled:opacity-35 dark:border-white/15 dark:bg-white/5"
                      >
                        <ChevronLeft className="size-3.5" strokeWidth={2.5} />
                      </button>
                      <span className="min-w-9 text-center text-[10px] font-semibold tabular-nums text-[#012360] dark:text-slate-200">
                        {safeGatePage + 1}/{gatePageCount}
                      </span>
                      <button
                        type="button"
                        aria-label="Next eligibility page"
                        disabled={safeGatePage >= gatePageCount - 1}
                        onClick={() =>
                          setGatePage((page) =>
                            Math.min(gatePageCount - 1, page + 1),
                          )
                        }
                        className="flex size-7 items-center justify-center rounded-full border border-primary/15 bg-white text-primary disabled:opacity-35 dark:border-white/15 dark:bg-white/5"
                      >
                        <ChevronRight className="size-3.5" strokeWidth={2.5} />
                      </button>
                    </div>
                  ) : null}
                </div>

                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {pagedGates.map((gate) => (
                    <li
                      key={gate.label}
                      className={cn(
                        "flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold ring-1",
                        gate.on
                          ? "bg-emerald-50 text-emerald-800 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/20"
                          : "bg-white text-slate-500 ring-primary/10 dark:bg-white/5 dark:text-slate-400 dark:ring-white/10",
                      )}
                      title={gate.label}
                    >
                      <span
                        className={cn(
                          "flex size-3.5 shrink-0 items-center justify-center rounded-full",
                          gate.on
                            ? "bg-emerald-600 text-white dark:bg-emerald-400 dark:text-emerald-950"
                            : "border border-slate-300 dark:border-slate-600",
                        )}
                      >
                        {gate.on ? (
                          <Check className="size-2" strokeWidth={3} />
                        ) : null}
                      </span>
                      <span className="min-w-0 truncate">{gate.label}</span>
                    </li>
                  ))}
                </ul>

                {gatePageCount > 1 ? (
                  <div className="mt-3 flex justify-center gap-1">
                    {Array.from({ length: gatePageCount }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Eligibility page ${index + 1}`}
                        onClick={() => setGatePage(index)}
                        className={cn(
                          "size-1.5 rounded-full transition",
                          index === safeGatePage
                            ? "bg-primary"
                            : "bg-primary/20 hover:bg-primary/40",
                        )}
                      />
                    ))}
                  </div>
                ) : null}
              </section>

              {/* Windows */}
              <section className="min-w-0 p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-full border border-primary/15 bg-white text-primary dark:border-white/15 dark:bg-white/5">
                    <CalendarRange className="size-3.5" strokeWidth={2} />
                  </span>
                  <p className="text-sm font-semibold text-[#012360] dark:text-white">
                    Windows
                  </p>
                </div>
                <ul className="space-y-2">
                  <li className="rounded-2xl bg-white px-3 py-2.5 text-sm shadow-sm ring-1 ring-primary/10 dark:bg-white/5 dark:ring-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-primary/50">
                      Register
                    </p>
                    <p className="mt-0.5 wrap-break-word font-medium text-[#012360] dark:text-slate-100">
                      {registerLabel}
                    </p>
                  </li>
                  <li className="rounded-2xl bg-white px-3 py-2.5 text-sm shadow-sm ring-1 ring-primary/10 dark:bg-white/5 dark:ring-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-primary/50">
                      Vote
                    </p>
                    <p className="mt-0.5 wrap-break-word font-medium text-[#012360] dark:text-slate-100">
                      {voteLabel}
                    </p>
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
