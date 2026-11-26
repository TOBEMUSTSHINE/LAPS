import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { PubWrap } from "../shell/primitives";

const FAQS = [
  {
    q: "Who can vote in LAPS elections?",
    a: "Signed-in members with verified association dues. Candidates may vote for themselves unless an election officer turns that off for a given election.",
  },
  {
    q: "Can I watch live results without signing in?",
    a: "Yes. Open and closed elections publish live or final tallies on the public Elections page. Casting a ballot still requires sign-in and dues clearance.",
  },
  {
    q: "How do I clear my association dues?",
    a: "Transfer the published amount to the LAPS account, upload your transfer proof on the Dues page (or in the student portal), and wait for an officer to verify the receipt in-app.",
  },
  {
    q: "Where do learning resources live?",
    a: "In the Learning library, organised by academic level and course. Cleared members get the fullest access, including AI study tools where the executive has enabled them.",
  },
  {
    q: "What happens when an event is cancelled?",
    a: "Cancelled programmes are hidden from the public calendar. Association officers can still open the red calendar day in admin to see details and when it was cancelled.",
  },
] as const;

export default function HomeFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <PubWrap className="px-4 py-10 sm:px-0 sm:py-14">
      <div className="pub-rise mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-grey)">
          FAQ
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl">
          Questions, answered.
        </h2>
        <p className="mt-3 text-sm text-(--pub-grey) sm:text-base">
          Straight answers for members, candidates, and visitors.
        </p>
      </div>

      <div className="pub-rise pub-d1 mx-auto mt-10 max-w-2xl divide-y divide-(--pub-line) border-y border-(--pub-line)">
        {FAQS.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.q}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 py-5 text-left sm:gap-4"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                <span className="min-w-0 text-sm font-semibold text-(--pub-ink) sm:text-base">
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-(--pub-grey) transition duration-300",
                    isOpen && "rotate-180 text-(--pub-ink)",
                  )}
                />
              </button>
              <div
                className={cn(
                  "overflow-hidden pb-5 pr-6 text-sm leading-relaxed text-(--pub-grey)",
                  !isOpen && "hidden",
                )}
              >
                {item.a}
              </div>
            </div>
          );
        })}
      </div>
    </PubWrap>
  );
}
