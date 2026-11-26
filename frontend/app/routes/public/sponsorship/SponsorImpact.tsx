import { IMPACT_STATS } from "./packages";
import { cn } from "@/lib/utils";

export default function SponsorImpact() {
  return (
    <section className="pub-wrap py-8 sm:py-12" data-aos>
      <div className="grid gap-4 sm:grid-cols-3">
        {IMPACT_STATS.map((stat) => (
          <article
            key={stat.label}
            className={cn(
              "sponsor-stat rounded-[1.75rem] border border-(--pub-line) bg-white p-6 sm:p-7 dark:bg-white/5",
              "active" in stat && stat.active && "sponsor-stat-active",
            )}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-grey)">
              {stat.brand}
            </p>
            <p className="font-display mt-5 text-4xl font-bold tracking-tight text-(--pub-ink) sm:text-[2.75rem]">
              {stat.value}
            </p>
            <p className="mt-2 text-sm font-semibold text-(--pub-ink)">
              {stat.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-(--pub-grey)">
              {stat.copy}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
