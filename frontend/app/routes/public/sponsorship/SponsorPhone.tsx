import { useRef, useState, type PointerEvent } from "react";
import { Award, Megaphone } from "lucide-react";
import BrandLogo from "@/components/global/BrandLogo";

const CHATS = [
  {
    side: "them" as const,
    text: "We’d like to sponsor congress branding this session.",
  },
  {
    side: "us" as const,
    text: "Brilliant — stage, banners, and programme credits are open.",
  },
  {
    side: "them" as const,
    text: "Can alumni also fund an academic award?",
  },
  {
    side: "us" as const,
    text: "Yes. We’ll send a named-prize brief within 48 hours.",
  },
];

export default function SponsorPhone() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 10 });
  };

  const onLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section className="pub-wrap py-8 sm:py-14" data-aos>
      <div className="overflow-hidden rounded-4xl bg-(--pub-muted) px-5 py-10 sm:rounded-[2.5rem] sm:px-8 sm:py-12 md:px-8 md:py-12 lg:px-14 lg:py-14">
        <div className="grid items-center gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div
            ref={stageRef}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className="relative flex flex-col items-center gap-4 md:items-start"
            style={{ perspective: "900px" }}
          >
            <div
              aria-hidden
              className="absolute -left-6 top-10 hidden h-40 w-40 rounded-full bg-(--pub-gold)/25 blur-3xl sm:block"
            />
            <div
              aria-hidden
              className="absolute -right-4 bottom-8 hidden h-36 w-36 rounded-full bg-(--pub-brand)/20 blur-3xl sm:block"
            />

            {/* In-flow on mobile/tablet; floats beside phone on desktop */}
            <div className="relative z-10 order-first w-full max-w-60 self-center rounded-2xl border border-white/80 bg-white/95 px-4 py-3 text-center shadow-[0_18px_36px_-20px_rgba(1,35,96,0.45)] backdrop-blur md:self-start md:text-left lg:absolute lg:-right-3 lg:top-6 lg:w-auto lg:max-w-none lg:px-3 lg:py-2 lg:text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--pub-ink)">
                Partner desk
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-(--pub-grey)">
                Reply in under 48h
              </p>
            </div>

            <div className="pub-float relative" style={{ transformOrigin: "50% 80%" }}>
              <div
                className="sponsor-phone"
                style={{
                  animation: "none",
                  transform: `rotate(${-8 + tilt.y * 0.12}deg) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  transition: "transform 160ms ease-out",
                }}
              >
                <div className="sponsor-phone-screen">
                  <div className="sponsor-phone-notch" />

                  <div className="flex h-full flex-col px-3.5 pb-4 pt-9">
                    <div className="flex items-center gap-2.5">
                      <BrandLogo seal className="size-8 ring-2 ring-white/20" />
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-bold text-white">
                          LAPS Partners
                        </p>
                        <p className="text-[9px] font-medium text-white/55">
                          Executive desk · Online
                        </p>
                      </div>
                      <span className="ml-auto rounded-full bg-(--pub-gold)/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-(--pub-gold)">
                        Live
                      </span>
                    </div>

                    <div className="mt-4 flex-1 space-y-2.5 overflow-hidden">
                      {CHATS.map((msg, i) => (
                        <div
                          key={msg.text}
                          className={
                            msg.side === "us"
                              ? "ml-5 rounded-2xl rounded-br-md bg-[#1a4a9e] px-3 py-2 text-[10.5px] leading-snug text-white shadow-sm"
                              : "mr-5 rounded-2xl rounded-bl-md bg-white/10 px-3 py-2 text-[10.5px] leading-snug text-white/90 backdrop-blur-sm"
                          }
                          style={{
                            animation: `pub-rise 520ms cubic-bezier(0.22, 1, 0.36, 1) ${180 + i * 140}ms both`,
                          }}
                        >
                          {msg.text}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-2.5 ring-1 ring-white/10">
                      <div className="sponsor-wave shrink-0">
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                      <p className="min-w-0 flex-1 truncate text-[10px] font-medium text-white/55">
                        Voice note · Partnership brief
                      </p>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--pub-gold) text-(--pub-on-gold)">
                        <Megaphone className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-grey)">
              How it works
            </p>
            <h2 className="font-display mt-3 max-w-[16ch] text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl lg:text-[2.65rem]">
              Partnership that powers physiotherapy students
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
              Tell us your lane. The LAPS executive matches you to congress,
              kits, awards, or custom welfare — then keeps the conversation
              professional and measurable.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <FeatureMini
                icon={Megaphone}
                title="Lead generation for clinics"
                copy="Meet rising physiotherapists at congress and campus programmes."
              />
              <FeatureMini
                icon={Award}
                title="Brand with purpose"
                copy="Put your name on excellence prizes, kits, and student welfare."
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureMini({
  icon: Icon,
  title,
  copy,
}: {
  icon: typeof Megaphone;
  title: string;
  copy: string;
}) {
  return (
    <div className="pub-soft-lift rounded-[1.35rem] border border-(--pub-line) bg-white p-5 dark:bg-white/5">
      <span className="flex size-10 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand)">
        <Icon className="size-4" />
      </span>
      <h3 className="mt-4 font-display text-base font-bold text-(--pub-ink)">
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-(--pub-grey)">
        {copy}
      </p>
    </div>
  );
}
