import {
  Briefcase,
  CalendarRange,
  FilePlus,
  FileText,
  Scale,
  Users,
  Vote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { STEPS } from "./constants";
import CriteriaStudio from "./CriteriaStudio";
import CriterionRow from "./CriterionRow";
import LivePreview from "./LivePreview";
import PositionStudio from "./PositionStudio";
import SectionShell from "./SectionShell";
import type { LapsElectionsPage } from "./useLapsElectionsPage";

export default function ElectionComposer({
  page,
}: {
  page: LapsElectionsPage;
}) {
  const {
    step,
    openSections,
    setOpenSections,
    title,
    setTitle,
    description,
    setDescription,
    allowSelfVote,
    setAllowSelfVote,
    allowRegistration,
    setAllowRegistration,
    positions,
    setPositions,
    customPosition,
    setCustomPosition,
    requirements,
    setRequirements,
    customRule,
    setCustomRule,
    registerStartAt,
    setRegisterStartAt,
    registerEndAt,
    setRegisterEndAt,
    startAt,
    setStartAt,
    endAt,
    setEndAt,
    create,
    criteriaCount,
    goStep,
  } = page;

  return (
    <div className="min-w-0 space-y-3">
      <LivePreview
        title={title}
        description={description}
        positions={positions}
        requirements={requirements}
        allowRegistration={allowRegistration}
        allowSelfVote={allowSelfVote}
        registerStartAt={registerStartAt}
        registerEndAt={registerEndAt}
        startAt={startAt}
        endAt={endAt}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((item, index) => {
          const active = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goStep(item.id)}
              className={cn(
                "election-rise flex min-w-0 items-center gap-2 rounded-2xl border px-2.5 py-2 text-left transition duration-300 sm:rounded-full sm:px-3.5",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-black/8 bg-white/90 text-foreground dark:border-white/10 dark:bg-card/90",
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  active ? "bg-white/20" : "bg-primary/10 text-primary",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "block truncate text-[10px]",
                    active ? "text-white/70" : "text-muted-foreground",
                  )}
                >
                  {item.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div id="election-step-basics" className="min-w-0">
        <SectionShell
          open={openSections.basics}
          onToggle={() =>
            setOpenSections((prev) => ({ ...prev, basics: !prev.basics }))
          }
          title="Election basics"
          subtitle="Name the race and set the story students will read."
          icon={FileText}
        >
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Election title"
            className="h-12 rounded-2xl text-base"
          />
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short description — vision, timeline, or rules summary"
            className="min-h-27.5 rounded-2xl"
          />
          <div className="grid min-w-0 gap-2 md:grid-cols-2">
            <CriterionRow
              icon={Users}
              title="Student self-registration"
              description="Let eligible members apply themselves."
              active={allowRegistration}
              onToggle={() => setAllowRegistration((value) => !value)}
            />
            <CriterionRow
              icon={Vote}
              title="Allow self-vote"
              description="Candidates may vote for themselves."
              active={allowSelfVote}
              onToggle={() => setAllowSelfVote((value) => !value)}
            />
          </div>
        </SectionShell>
      </div>

      <div id="election-step-positions" className="min-w-0">
        <SectionShell
          open={openSections.positions}
          onToggle={() =>
            setOpenSections((prev) => ({
              ...prev,
              positions: !prev.positions,
            }))
          }
          title="Offices & seats"
          subtitle="Select available positions or invent new ones."
          icon={Briefcase}
          badge={`${positions.length} selected`}
        >
          <PositionStudio
            list={positions}
            setList={setPositions}
            draft={customPosition}
            setDraft={setCustomPosition}
          />
        </SectionShell>
      </div>

      <div id="election-step-criteria" className="min-w-0">
        <SectionShell
          open={openSections.criteria}
          onToggle={() =>
            setOpenSections((prev) => ({
              ...prev,
              criteria: !prev.criteria,
            }))
          }
          title="Eligibility criteria"
          subtitle="Gates for LAPS physiotherapy members only."
          icon={Scale}
          badge={`${criteriaCount} active`}
        >
          <CriteriaStudio
            req={requirements}
            setReq={setRequirements}
            customRule={customRule}
            setCustomRule={setCustomRule}
          />
        </SectionShell>
      </div>

      <div id="election-step-schedule" className="min-w-0">
        <SectionShell
          open={openSections.schedule}
          onToggle={() =>
            setOpenSections((prev) => ({
              ...prev,
              schedule: !prev.schedule,
            }))
          }
          title="Registration & voting windows"
          subtitle="Optional — leave blank to rely on open/close status."
          icon={CalendarRange}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                Registration opens
              </p>
              <Input
                type="datetime-local"
                value={registerStartAt}
                onChange={(event) => setRegisterStartAt(event.target.value)}
                className="h-11 w-full min-w-0 rounded-2xl"
              />
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                Registration closes
              </p>
              <Input
                type="datetime-local"
                value={registerEndAt}
                onChange={(event) => setRegisterEndAt(event.target.value)}
                className="h-11 w-full min-w-0 rounded-2xl"
              />
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                Voting opens
              </p>
              <Input
                type="datetime-local"
                value={startAt}
                onChange={(event) => setStartAt(event.target.value)}
                className="h-11 w-full min-w-0 rounded-2xl"
              />
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                Voting closes
              </p>
              <Input
                type="datetime-local"
                value={endAt}
                onChange={(event) => setEndAt(event.target.value)}
                className="h-11 w-full min-w-0 rounded-2xl"
              />
            </div>
          </div>
        </SectionShell>
      </div>

      <div className="sticky bottom-24 z-10 rounded-[22px] border border-black/6 bg-white/95 p-3 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:border-white/10 dark:bg-card/95 md:bottom-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {positions.length} offices
            </span>
            {" · "}
            <span className="font-semibold text-foreground">
              {criteriaCount} criteria
            </span>
            {" · saved as draft"}
          </div>
          <Button
            className="h-11 w-full rounded-full sm:w-auto"
            disabled={!title.trim() || create.isPending}
            onClick={() => create.mutate()}
          >
            <FilePlus className="size-4" />
            {create.isPending ? "Creating…" : "Create draft election"}
          </Button>
        </div>
      </div>
    </div>
  );
}
