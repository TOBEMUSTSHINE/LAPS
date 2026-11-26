import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { getSettings } from "@/lib/api";
import { ArrowPill } from "./shell/primitives";
import SponsorEnquiry from "./sponsorship/SponsorEnquiry";
import SponsorHero from "./sponsorship/SponsorHero";
import SponsorImpact from "./sponsorship/SponsorImpact";
import SponsorPackages from "./sponsorship/SponsorPackages";
import SponsorPhone from "./sponsorship/SponsorPhone";
import SponsorQuotes from "./sponsorship/SponsorQuotes";
import SponsorTrust from "./sponsorship/SponsorTrust";

export function meta() {
  return [
    { title: "Sponsorship · LAPS" },
    {
      name: "description",
      content:
        "Partner with LAPS — sponsor congress, sports kits, academic awards, and student welfare at Lead City University.",
    },
  ];
}

export default function Sponsorship() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [packageInterest, setPackageInterest] = useState("");
  const name =
    settings.data?.associationName ||
    "Lead City Association of Physiotherapy Students";
  const heroFace =
    settings.data?.heroExcos?.find(
      (e) => e.imageUrl?.trim() && e.name?.trim(),
    ) ?? settings.data?.heroExcos?.[0];

  const selectPackage = (id: string) => {
    setPackageInterest(id);
    document.getElementById("enquiry")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="sponsor-page">
      <SponsorHero
        associationName={name}
        avatarUrl={heroFace?.imageUrl}
        avatarName={heroFace?.name}
      />
      <SponsorImpact />
      <SponsorPhone />
      <SponsorTrust />
      <SponsorPackages selected={packageInterest} onSelect={selectPackage} />
      <SponsorQuotes />
      <SponsorEnquiry
        packageInterest={packageInterest}
        onPackageChange={setPackageInterest}
        supportEmail={settings.data?.supportEmail}
        supportPhone={settings.data?.supportPhone}
      />

      <div className="pub-wrap pb-16" data-aos>
        <div className="relative overflow-hidden rounded-4xl bg-[#ECEFF3] px-6 py-10 text-(--pub-ink) sm:rounded-[2.5rem] sm:px-10 sm:py-12 dark:bg-white/6 dark:text-foreground">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 top-1/2 size-64 -translate-y-1/2 rounded-full bg-(--pub-gold)/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-8 top-0 size-56 rounded-full bg-(--pub-brand)/8 blur-3xl"
          />
          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Put your name on the next LAPS session
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--pub-grey)">
                From congress stages to academic prizes — every partnership
                lands with students who feel it.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ArrowPill to="#enquiry" tone="ink">
                Send an enquiry
              </ArrowPill>
              <Link
                to="/about"
                className="pub-pill-cta inline-flex items-center gap-1.5 rounded-full border border-(--pub-line) bg-white px-5 py-3 text-sm font-semibold text-(--pub-ink) dark:border-white/15 dark:bg-white/10 dark:text-foreground"
              >
                About LAPS
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
