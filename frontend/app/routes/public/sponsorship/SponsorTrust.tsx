import { TRUST_MARKS } from "./packages";

export default function SponsorTrust() {
  const loop = [...TRUST_MARKS, ...TRUST_MARKS];

  return (
    <section className="py-8 sm:py-10" data-aos>
      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-(--pub-grey)">
        Trusted lanes · Clinics · Alumni · Brands
      </p>
      <div className="relative mt-6 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-white to-transparent dark:from-[#0b1220]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-white to-transparent dark:from-[#0b1220]"
        />
        <div className="sponsor-marquee">
          {loop.map((mark, i) => (
            <span
              key={`${mark}-${i}`}
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-(--pub-ink)/45"
            >
              <span className="size-1.5 rounded-full bg-(--pub-gold)" />
              {mark}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
