import { Link } from "react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  ClipboardList,
  CreditCard,
  ShieldCheck,
  Upload,
  Wallet,
} from "lucide-react";
import { getSettings } from "@/lib/api";
import { money, queryError } from "@/components/laps/format";
import { authClient } from "@/lib/auth-client";
import { getDuesPayUrl } from "@/lib/duesPay";
import {
  ArrowPill,
  CenterHero,
  FeatureTrio,
  GhostPill,
  GoldMark,
  PathwayGrid,
  QuoteSlider,
  ShowcaseBand,
  SplitCta,
  WhySplit,
} from "./shell/pageSections";

export function meta() {
  return [{ title: "Dues · LAPS" }];
}

export default function PublicDues() {
  const { data: session } = authClient.useSession();
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const bank = settings.data;
  const duesLabel = bank
    ? money(bank.duesAmount, bank.duesCurrency)
    : "—";
  const payUrl = useMemo(() => getDuesPayUrl(), []);
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(payUrl)}`;
  const portalTo = session ? "/app/dues" : "/login";

  return (
    <div>
      <CenterHero
        eyebrow="Association dues"
        title={
          <>
            Pay once. Stay <GoldMark>cleared</GoldMark> for the session.
          </>
        }
        copy="Transfer the published amount, upload your receipt, and let a dues officer verify — unlocking elections and member tools."
        primary={
          <ArrowPill to={portalTo} tone="gold">
            {session ? "Upload your receipt" : "Sign in to upload"}
          </ArrowPill>
        }
        secondary={<GhostPill to="/about">How membership works</GhostPill>}
        visual={
          <div className="pub-showcase-frame relative mx-auto max-w-lg p-5 sm:p-8">
            <div className="rounded-3xl bg-(--pub-gold) p-8 text-(--pub-ink) shadow-inner">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                Amount due
              </p>
              <p className="mt-3 font-display text-5xl font-bold tracking-tight">
                {duesLabel}
              </p>
              <p className="mt-2 text-sm opacity-80">
                {bank?.duesSession || "Session set by the executive"}
              </p>
            </div>
            <div className="pub-bounce absolute -right-1 -top-3 rounded-2xl border border-(--pub-line) bg-white px-3 py-2 shadow-lg sm:-right-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                <BadgeCheck className="size-3.5" />
                After verify · unlocked
              </p>
            </div>
          </div>
        }
      />

      {settings.isError ? (
        <p className="pub-wrap text-sm text-destructive">
          {queryError(settings.error)}
        </p>
      ) : null}

      <FeatureTrio
        items={[
          {
            icon: CreditCard,
            title: "Pay once",
            copy: "Transfer the published amount to the association account using the details below.",
          },
          {
            icon: Upload,
            title: "Upload receipt",
            copy: "Sign in to the student portal and attach your proof of payment for review.",
          },
          {
            icon: BadgeCheck,
            title: "Get verified",
            copy: "A dues officer marks you paid — then elections and member tools unlock.",
          },
        ]}
      />

      <WhySplit
        title={
          <>
            Why clearance matters for{" "}
            <GoldMark>every member</GoldMark>.
          </>
        }
        copy="Dues fund association programmes. Verification keeps ballots and member access fair."
        media={
          <div className="grid gap-3 rounded-4xl border border-(--pub-line) bg-white p-5 sm:grid-cols-2 sm:p-6">
            {[
              { icon: Wallet, label: "Published amount", value: duesLabel },
              {
                icon: ClipboardList,
                label: "Session",
                value: bank?.duesSession || "—",
              },
              {
                icon: ShieldCheck,
                label: "Status path",
                value: "Transfer → upload → verify",
              },
              {
                icon: BadgeCheck,
                label: "Unlocks",
                value: "Elections · member tools",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl bg-(--pub-muted) px-4 py-4"
              >
                <card.icon className="size-4 text-(--pub-gold)" />
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
                  {card.label}
                </p>
                <p className="mt-1 text-sm font-bold text-(--pub-ink)">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        }
        points={[
          {
            icon: CreditCard,
            title: "One transfer per session",
            copy: "Use the published bank details exactly. Keep your receipt for upload.",
            tone: "gold",
          },
          {
            icon: Upload,
            title: "Manual verification",
            copy: "Officers review receipts before your status becomes paid — no guesswork.",
            tone: "brand",
          },
          {
            icon: BadgeCheck,
            title: "Access follows clearance",
            copy: "Open elections and member features stay behind verified dues.",
            tone: "muted",
          },
        ]}
      />

      <ShowcaseBand
        title="Bank transfer & scan to pay"
        copy="Published details from the executive. Scan the QR to open transfer and receipt upload on LAPS."
      >
        <div className="grid gap-0 lg:grid-cols-[1.25fr_0.85fr]">
          <div className="border-b border-(--pub-line) p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <h3 className="font-display text-xl font-bold text-(--pub-ink)">
              Bank transfer
            </h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Detail label="Bank" value={bank?.bankName} />
              <Detail label="Account name" value={bank?.accountName} />
              <Detail label="Account number" value={bank?.accountNumber} />
              <Detail label="Bank code" value={bank?.bankCode} />
              <Detail label="Amount" value={bank ? duesLabel : undefined} />
              <Detail label="Session" value={bank?.duesSession} />
            </div>
            <p className="mt-5 text-sm text-(--pub-grey)">
              {bank?.duesInstructions ||
                "Transfer details will appear once the executive publishes them."}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
            <p className="font-display text-lg font-bold text-(--pub-ink)">
              Scan to pay
            </p>
            <p className="mt-1 text-xs text-(--pub-grey)">
              Opens LAPS pay + receipt upload
            </p>
            <img
              src={qr}
              alt="QR code linking to LAPS pay page"
              className="pub-bounce mt-5 size-48 rounded-2xl bg-white p-2"
            />
            <Link
              to="/about"
              className="mt-4 text-sm font-semibold text-(--pub-ink) underline-offset-4 hover:underline"
            >
              Questions? Contact the executive
            </Link>
          </div>
        </div>
      </ShowcaseBand>

      <PathwayGrid
        title="What clearance unlocks"
        copy="After verification, these parts of membership open up."
        items={[
          { label: "Elections", to: "/elections", hint: "Cast a ballot" },
          { label: "Learning", to: "/learning", hint: "Library + AI" },
          { label: "Events", to: "/events", hint: "Programmes" },
          { label: "News", to: "/news", hint: "Desk alerts" },
          { label: "Portal dues", to: portalTo, hint: "Upload receipt" },
          { label: "Register", to: "/register", hint: "New members" },
          { label: "About", to: "/about", hint: "Association" },
          { label: "Pay page", to: "/pay", hint: "Quick pay" },
        ]}
      />

      <QuoteSlider
        slides={[
          {
            quote: `Transfer ${duesLabel}, upload your receipt, and stay ready for elections and member tools.`,
            attribution: "Session clearance",
            role: bank?.duesSession || "Current session",
          },
          {
            quote:
              "A dues officer verifies the payment before your status becomes paid — unlocking the ballot and member features.",
            attribution: "Verification desk",
            role: "Dues officers",
          },
          {
            quote:
              "Pay once for the published session. Keep your receipt — you will need it in the student portal.",
            attribution: "How to clear",
            role: "Bank transfer → upload",
          },
        ]}
      />

      <SplitCta
        title={
          <>
            Clear dues. Unlock the{" "}
            <span className="text-(--pub-gold)">session</span>.
          </>
        }
        checks={[
          `Transfer ${duesLabel} to the published account`,
          "Upload your receipt in the student portal",
          "Wait for officer verification — then vote and access member tools",
        ]}
        primary={
          <ArrowPill to={portalTo} tone="gold">
            {session ? "Upload receipt" : "Sign in to pay"}
          </ArrowPill>
        }
        media={
          <div className="flex h-full min-h-56 items-center justify-center p-8">
            <div className="pub-bounce rounded-3xl bg-(--pub-gold) px-8 py-6 text-center text-(--pub-ink)">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                Due now
              </p>
              <p className="mt-2 font-display text-3xl font-bold">{duesLabel}</p>
            </div>
          </div>
        }
      />
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-2xl bg-(--pub-muted) px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
        {label}
      </p>
      <p className="mt-1 font-semibold text-(--pub-ink)">{value || "—"}</p>
    </div>
  );
}
