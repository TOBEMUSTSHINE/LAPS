import { ACADEMIC_LEVELS } from "@/components/laps/format";
import { cn } from "@/lib/utils";

export const STUDENT_LEVEL_TABS = ["All", ...ACADEMIC_LEVELS] as const;
export type StudentLevelTab = (typeof STUDENT_LEVEL_TABS)[number];

export function StudentLevelTabs({
  value,
  onChange,
}: {
  value: StudentLevelTab;
  onChange: (next: StudentLevelTab) => void;
}) {
  return (
    <div className="-mx-1 flex w-full min-w-0 gap-1 overflow-x-auto px-1 pb-0.5 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
      {STUDENT_LEVEL_TABS.map((tab) => {
        const active = value === tab;
        const short =
          tab === "All" ? "All levels" : tab.replace(" Level", "").trim();
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            aria-pressed={active}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition duration-200",
              active
                ? "bg-[#012360] text-white shadow-sm"
                : "bg-white text-muted-foreground hover:bg-[#F4F6F9] hover:text-foreground dark:bg-card dark:hover:bg-white/10",
            )}
          >
            {short}
            {active ? (
              <span className="ml-1.5 inline-block size-1.5 rounded-full bg-white/80" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
