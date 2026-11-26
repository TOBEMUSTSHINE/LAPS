import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getSettings, listArticles, listEvents } from "@/lib/api";
import { money } from "@/components/laps/format";
import BrandLogo from "@/components/global/BrandLogo";
import HomeFaq from "./home/HomeFaq";
import HomeHappening from "./home/HomeHappening";
import HomeHero from "./home/HomeHero";
import HomePhysioPulse from "./home/HomePhysioPulse";
import HomeSessionGuide from "./home/HomeSessionGuide";
import { ArrowPill, PubWrap } from "./shell/primitives";

export function meta() {
  return [
    { title: "LAPS · Lead City Association of Physiotherapy Students" },
    {
      name: "description",
      content:
        "News, elections, events, learning resources, and dues for physiotherapy students at Lead City University.",
    },
  ];
}

export default function Home() {
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const articles = useQuery({
    queryKey: ["articles"],
    queryFn: () => listArticles(),
  });
  
  const events = useQuery({
    queryKey: ["events", "upcoming"],
    queryFn: () => listEvents(true),
  });

  const name = settings.data?.associationName || "LAPS";
  const duesLabel = settings.data
    ? money(settings.data.duesAmount, settings.data.duesCurrency)
    : "—";
  const duesSession = settings.data?.duesSession?.trim() || "";
  const upcoming = events.data ?? [];
  const stories = articles.data ?? [];

  return (
    <div className="home-page">
      <div data-aos className="aos-animate">
        <HomeHero associationName={name} heroExcos={settings.data?.heroExcos} />
      </div>

      <section className="py-10 sm:py-14" data-aos>
        <HomeHappening upcoming={upcoming} stories={stories} />
      </section>

      <PubWrap className="py-10 sm:py-14" data-aos>
        <HomeSessionGuide
          associationName={name}
          settings={settings.data}
          duesLabel={duesLabel}
        />
      </PubWrap>

      <PubWrap className="py-10 sm:py-14" data-aos>
        <HomePhysioPulse />
      </PubWrap>

      <PubWrap className="py-6 pb-10 sm:pb-14" data-aos>
        <div className="pub-rise relative overflow-hidden rounded-4xl bg-(--pub-brand) px-6 py-10 text-(--pub-on-brand) sm:px-10 sm:py-12">
          <div className="relative z-10 max-w-lg">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Clear your dues. Unlock full access.
            </h2>
            <p className="mt-3 text-sm text-(--pub-on-brand)/70">
              Transfer {duesLabel}, upload your receipt, and stay ready for
              elections and member tools.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <ArrowPill to="/dues" tone="gold">
                Pay dues
              </ArrowPill>
              <Link
                to="/about"
                className="text-sm font-semibold text-(--pub-on-brand)/85 underline-offset-4 hover:underline"
              >
                Learn more
              </Link>
            </div>
          </div>
          {/* Hanging ID-style LAPS member card */}
          <div className="pub-float absolute -right-2 bottom-[-12%] hidden w-46 rotate-[-8deg] sm:block lg:right-8 lg:w-51">
            {/* Lanyard */}
            <div className="mx-auto mb-[-0.35rem] flex w-[2.85rem] flex-col items-center">
              <div className="h-10 w-[1.15rem] rounded-b-[0.35rem] bg-[#111111] shadow-[inset_-2px_0_0_rgba(255,255,255,0.08)]" />
              <div className="relative z-2 -mt-1 flex size-5 items-center justify-center rounded-[0.3rem] border border-[#c8ccd2] bg-[linear-gradient(145deg,#f4f5f7,#d7dbe2)] shadow-sm">
                <span className="size-2 rounded-full bg-[#9aa1ab] ring-1 ring-[#6f7680]/40" />
              </div>
            </div>

            <div className="relative">
              {/* Rear badge */}
              <div className="absolute -left-3 top-4 h-46 w-41 rotate-[-14deg] rounded-[1.05rem] bg-[#111111] p-3.5 shadow-[0_18px_30px_-18px_rgba(0,0,0,0.55)]">
                <BrandLogo seal className="size-7 ring-1 ring-white/20" />
                <p className="mt-3 font-display text-lg font-bold tracking-tight text-white">
                  LAPS
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Association
                </p>
              </div>

              {/* Front ID card */}
              <div className="relative z-1 overflow-hidden rounded-[1.15rem] bg-[#f3f3f3] shadow-[0_22px_40px_-20px_rgba(0,0,0,0.55)] ring-1 ring-black/5">
                <div
                  className="relative flex h-[7.4rem] items-center justify-center bg-[#e8e8e8]"
                  style={{
                    clipPath:
                      "polygon(0% 0%, 100% 0%, 100% 70%, 82% 86%, 52% 72%, 24% 88%, 0% 78%)",
                  }}
                >
                  <BrandLogo
                    seal
                    className="size-[4.35rem] shadow-md ring-2 ring-white/70"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#111]">
                    LAPS card
                  </span>
                </div>

                <div className="relative -mt-5 px-3.5 pb-3.5 pt-1">
                  <p className="text-[1.35rem] font-bold leading-[1.05] tracking-tight text-[#111]">
                    Member
                  </p>
                  <p className="mt-0.5 text-[1.05rem] font-semibold leading-none text-[#111]">
                    Pass
                  </p>
                  <div className="mt-4 flex items-end justify-between gap-2 border-t border-black/5 pt-2.5">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                      Physiotherapy
                    </p>
                    <p className="max-w-[55%] truncate text-right text-[9px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
                      {duesSession}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PubWrap>

      <div data-aos>
        <HomeFaq />
      </div>
    </div>
  );
}
