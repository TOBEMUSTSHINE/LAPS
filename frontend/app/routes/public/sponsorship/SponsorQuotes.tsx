import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { PARTNER_QUOTES } from "./packages";

export default function SponsorQuotes() {
  const [index, setIndex] = useState(0);
  const quote = PARTNER_QUOTES[index];
  const total = PARTNER_QUOTES.length;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  return (
    <section className="pub-wrap py-8 sm:py-14" data-aos>
      <div className="relative overflow-hidden rounded-4xl border border-(--pub-line) bg-white px-6 py-10 dark:bg-white/5 sm:rounded-[2.5rem] sm:px-12 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-(--pub-gold)/15 blur-3xl"
        />
        <Quote className="size-10 text-(--pub-gold)/70" />
        <blockquote
          key={quote.name}
          className="mt-6 max-w-3xl font-display text-2xl font-bold leading-snug tracking-tight text-(--pub-ink) sm:text-3xl lg:text-[2.15rem]"
          style={{ animation: "pub-rise 480ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
        >
          “{quote.quote}”
        </blockquote>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-bold text-(--pub-ink)">{quote.name}</p>
            <p className="mt-0.5 text-sm text-(--pub-grey)">{quote.role}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="flex size-11 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) transition hover:scale-105"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="flex size-11 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) transition hover:scale-105"
            >
              <ArrowRight className="size-4" />
            </button>
            <span className="ml-2 text-xs font-semibold tabular-nums text-(--pub-grey)">
              {index + 1} / {total}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
