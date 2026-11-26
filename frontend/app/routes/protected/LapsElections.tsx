import { useState } from "react";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import ElectionComposer from "./laps-elections/ElectionComposer";
import ElectionManagePanel from "./laps-elections/ElectionManagePanel";
import ElectionStatusModal, {
  type ElectionStatusFilter,
} from "./laps-elections/ElectionStatusModal";
import ElectionStyles from "./laps-elections/ElectionStyles";
import ElectionsList from "./laps-elections/ElectionsList";
import { useLapsElectionsPage } from "./laps-elections/useLapsElectionsPage";

export function meta() {
  return [{ title: "LAPS elections" }];
}

const STATUS_CARDS: {
  key: ElectionStatusFilter;
  label: string;
}[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
];

export default function LapsElections() {
  const page = useLapsElectionsPage();
  const [statusFilter, setStatusFilter] = useState<ElectionStatusFilter | null>(
    null,
  );

  return (
    <DashPage className="min-w-0">
      <PageHeader
        title="LAPS elections"
        subtitle="Compose draft elections for physiotherapy students — offices, eligibility gates, and voting windows."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUS_CARDS.map((item, index) => {
          const value = page.counts[item.key];
          const accent = item.key === "open";
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className="min-w-0 rounded-3xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#012360]/30"
            >
              <DashCard
                className={cn(
                  "min-w-0 p-3! sm:p-4!",
                  statusFilter === item.key &&
                    !accent &&
                    "ring-2 ring-[#012360]/25",
                )}
                delay={index * 40}
                accent={accent}
              >
                <p
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wide",
                    accent ? "text-white/70" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {value}
                </p>
                <p
                  className={cn(
                    "mt-1.5 text-[10px] font-medium",
                    accent ? "text-white/65" : "text-muted-foreground",
                  )}
                >
                  View list
                </p>
              </DashCard>
            </button>
          );
        })}
      </div>

      <ElectionStatusModal
        filter={statusFilter}
        open={statusFilter !== null}
        onOpenChange={(next) => {
          if (!next) setStatusFilter(null);
        }}
        page={page}
      />

      <ElectionComposer page={page} />
      <ElectionsList page={page} />
      <ElectionManagePanel page={page} />
      <ElectionStyles />
    </DashPage>
  );
}
