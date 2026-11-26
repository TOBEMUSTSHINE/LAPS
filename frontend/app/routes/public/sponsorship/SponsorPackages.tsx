import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPONSOR_PACKAGES } from "./packages";

const accentMap = {
  navy: "bg-(--pub-brand) text-(--pub-on-brand)",
  gold: "bg-(--pub-gold) text-(--pub-on-gold)",
  mint: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  sky: "bg-sky-500/15 text-sky-900 dark:text-sky-300",
} as const;

export default function SponsorPackages({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section id="packages" className="pub-wrap scroll-mt-28 py-8 sm:py-14" data-aos>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-grey)">
          Partnership lanes
        </p>
        <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl">
          Pick a package to Sponsor.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          Tap a lane to prefill your enquiry. Custom collaborations are welcome;
          we keep the conversation focused on student impact.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {SPONSOR_PACKAGES.map((pkg) => {
          const Icon = pkg.icon;
          const active = selected === pkg.id;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => onSelect(pkg.id)}
              className={cn(
                "sponsor-pkg group flex flex-col rounded-[1.75rem] border border-(--pub-line) bg-white p-6 text-left dark:bg-white/5 sm:p-7",
                active && "sponsor-pkg-selected",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-105",
                    accentMap[pkg.accent],
                  )}
                >
                  <Icon className="size-5" />
                </span>
                {active ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--pub-gold)/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-(--pub-ink)">
                    <Check className="size-3" /> Selected
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-(--pub-grey) opacity-0 transition group-hover:opacity-100">
                    Select
                  </span>
                )}
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-(--pub-ink)">
                {pkg.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-(--pub-grey)">
                {pkg.blurb}
              </p>
              <ul className="mt-5 space-y-2 border-t border-(--pub-line) pt-4">
                {pkg.perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-center gap-2 text-sm font-medium text-(--pub-ink)"
                  >
                    <span className="flex size-5 items-center justify-center rounded-full bg-(--pub-gold)/20">
                      <Check className="size-3 text-(--pub-ink)" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
                Who uses this · Clinics · Alumni · Brands
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
