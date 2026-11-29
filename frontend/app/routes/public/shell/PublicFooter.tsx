import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { getSettings, subscribeNewsletter } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import {
  LAPS_INSTAGRAM_HANDLE,
  LAPS_INSTAGRAM_URL,
  publicContactEmail,
} from "@/lib/public-contact";

const COLUMNS = [
  {
    title: "Quick link",
    links: [
      { to: "/", label: "Home" },
      { to: "/about", label: "About us" },
      { to: "/news", label: "News" },
      { to: "/events", label: "Programme" },
    ],
  },
  {
    title: "Association",
    links: [
      { to: "/elections", label: "Elections" },
      { to: "/learning", label: "Learning" },
      { to: "/dues", label: "Dues" },
      { to: "/sponsorship", label: "Sponsorship" },
    ],
  },
  {
    title: "Members",
    links: [
      { to: "/register", label: "Join LAPS" },
      { to: "/login", label: "Sign in" },
      { to: "/dues", label: "Clear dues" },
      { to: "/learning", label: "Library" },
    ],
  },
  {
    title: "Explore",
    links: [
      { to: "/news", label: "Desk updates" },
      { to: "/elections", label: "Live ballots" },
      { to: "/events", label: "Calendar" },
      { to: "/about", label: "Our story" },
    ],
  },
] as const;

export default function PublicFooter() {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const deskEmail = publicContactEmail(settings.data?.supportEmail);

  const subscribe = useMutation({
    mutationFn: () => subscribeNewsletter(email.trim(), "footer"),
    onSuccess: (data) => {
      toast.success(data.message || "Subscribed to the LAPS newsletter");
      setEmail("");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Enter your email address");
      return;
    }
    subscribe.mutate();
  };

  return (
    <footer className="mx-auto mt-16 w-[99%] pb-3 sm:pb-5">
      <div className="relative w-full overflow-hidden rounded-[1.75rem] bg-[#012360] text-white sm:rounded-4xl">
        <div className="relative z-10 px-6 pb-6 pt-10 sm:px-10 sm:pb-8 sm:pt-12 lg:px-14 lg:pt-14">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.35fr] lg:gap-16">
            <div className="max-w-md">
              <Link
                to="/"
                className="font-display text-2xl font-bold tracking-[0.08em] text-white sm:text-3xl"
              >
                LAPS
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-white/55">
                Lead City Association of Physiotherapy Students — elections,
                learning, programme dates, and session dues for every level at
                Lead City University, Ibadan.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 text-sm">
                <a
                  href={`mailto:${deskEmail}`}
                  className="inline-flex min-w-0 items-center gap-2 break-all text-white/70 transition hover:text-(--pub-gold)"
                >
                  <Mail className="size-4 shrink-0" />
                  {deskEmail}
                </a>
                <a
                  href={LAPS_INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-white/70 transition hover:text-(--pub-gold)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4 shrink-0"
                    aria-hidden
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  {LAPS_INSTAGRAM_HANDLE}
                </a>
              </div>

              <div className="mt-8">
                <p className="text-sm font-semibold text-white">Newsletter</p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/45">
                  Desk updates, programme reminders, and election notices —
                  straight to your inbox.
                </p>
                <form
                  onSubmit={onSubmit}
                  className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch"
                >
                  <label className="sr-only" htmlFor="laps-newsletter-email">
                    Email address
                  </label>
                  <input
                    id="laps-newsletter-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-(--pub-gold)/60"
                  />
                  <button
                    type="submit"
                    disabled={subscribe.isPending}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-(--pub-gold) px-5 text-sm font-semibold text-[#012360] transition hover:brightness-105 disabled:opacity-60"
                  >
                    {subscribe.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        Subscribe
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <p className="text-sm font-semibold text-white">{col.title}</p>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((link) => (
                      <li key={`${col.title}-${link.to}-${link.label}`}>
                        <Link
                          to={link.to}
                          className="text-sm text-white/50 transition hover:text-(--pub-gold)"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
            <p>
              ©{year} LAPS · Lead City University, Ibadan. All rights reserved.
            </p>
            <p>Physiotherapy students · One membership · One trusted home</p>
          </div>
        </div>

        <div
          aria-hidden
          className="pointer-events-none relative z-0 -mt-6 select-none overflow-hidden pb-0 sm:-mt-10"
        >
          <p
            className="font-display text-center text-[clamp(4.5rem,22vw,12.5rem)] font-bold leading-[0.82] tracking-[-0.06em]"
            style={{
              background:
                "linear-gradient(180deg, #E8A317 0%, #E8A317 28%, rgba(232,163,23,0.35) 58%, rgba(1,35,96,0) 92%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              transform: "translateY(18%)",
            }}
          >
            LAPS
          </p>
        </div>
      </div>
    </footer>
  );
}
