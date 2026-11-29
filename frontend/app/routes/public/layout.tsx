import { useEffect, useState, type CSSProperties } from "react";
import { Link, NavLink, Outlet } from "react-router";
import {
  BookOpen,
  CalendarDays,
  Handshake,
  Info,
  LayoutGrid,
  KeyRound,
  Menu,
  Newspaper,
  UserRound,
  Vote,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import BrandLogo from "@/components/global/BrandLogo";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { playMenuPop } from "@/lib/menu-pop";
import PubAos from "@/components/global/PubAos";
import PublicStyles from "./shell/PublicStyles";
import PublicFooter from "./shell/PublicFooter";

const links = [
  { to: "/about", label: "About" },
  { to: "/news", label: "News" },
  { to: "/elections", label: "Elections" },
  { to: "/events", label: "Events" },
  { to: "/learning", label: "Learning" },
  { to: "/sponsorship", label: "Sponsorship" },
  { to: "/dues", label: "Dues" },
];

/** Left spoke nodes (top → bottom). */
const hubLeft: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/about", label: "About", icon: Info },
  { to: "/news", label: "News", icon: Newspaper },
  { to: "/elections", label: "Vote", icon: Vote },
  { to: "/events", label: "Events", icon: CalendarDays },
];

/** Right spoke nodes (top → bottom). */
const hubRight: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/learning", label: "Learn", icon: BookOpen },
  { to: "/sponsorship", label: "Partners", icon: Handshake },
  { to: "/dues", label: "Dues", icon: Wallet },
  { to: "/", label: "Home", icon: LayoutGrid },
];

/** Real OSM static map of Oyo State — modal wallpaper. */
const OYO_MAP_BG =
  "https://staticmap.openstreetmap.de/staticmap.php?center=8.05,3.95&zoom=8&size=900x1200&maptype=mapnik&markers=7.401,3.917,lightblue1";

function HubNode({
  to,
  label,
  icon: Icon,
  side,
  index,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: LucideIcon;
  side: "l" | "r";
  index: number;
  onNavigate: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "pub-hub-node",
          side === "l" ? "pub-hub-node-l" : "pub-hub-node-r",
          isActive && "pub-hub-node-active",
        )
      }
      style={{ "--i": index } as CSSProperties}
      data-i={index}
    >
      <span className="pub-hub-node-icon">
        <Icon className="size-3.5 text-(--pub-brand)" strokeWidth={1.75} />
      </span>
      <span className="pub-hub-node-label">{label}</span>
    </NavLink>
  );
}

export default function PublicLayout() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;
  const portal = role === "student" ? "/app" : "/dashboard";
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) playMenuPop();
  }, [menuOpen]);

  return (
    <div className="pub min-h-svh">
      <PublicStyles />
      <header className="sticky top-0 z-40 pt-3 sm:pt-4">
        <div className="pub-wrap">
          <div className="flex h-14 items-center gap-2 rounded-full border border-(--pub-line) bg-white/90 px-2.5 shadow-[0_12px_40px_-18px_rgba(1,35,96,0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-background/90 sm:h-15 sm:gap-3 sm:px-3">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-2.5"
            >
              <BrandLogo size="sm" seal className="size-8 sm:size-9" />
              <span className="font-display text-sm font-bold tracking-tight text-(--pub-ink) dark:text-foreground sm:text-base">
                LAPS
              </span>
            </Link>

            <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      "rounded-full px-3 py-1.5 text-[13px] font-medium transition",
                      isActive
                        ? "bg-(--pub-brand) text-(--pub-on-brand) shadow-sm"
                        : "text-(--pub-grey) hover:bg-(--pub-muted) hover:text-(--pub-ink)",
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <ThemeToggle className="size-9 rounded-full border border-(--pub-line)" />
              {session ? (
                <Link
                  to={portal}
                  aria-label="Open portal"
                  className="hidden size-9 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) sm:inline-flex sm:size-10"
                >
                  <UserRound className="size-4" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  aria-label="Sign in"
                  className="hidden size-9 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) sm:inline-flex sm:size-10"
                >
                  <UserRound className="size-4" />
                </Link>
              )}

              <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="inline-flex size-9 shrink-0 rounded-full border border-(--pub-line) bg-white text-(--pub-ink) shadow-sm dark:bg-white/10 dark:text-(--pub-ink) lg:hidden"
                    aria-label="Open menu"
                  >
                    <Menu className="size-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent
                  showCloseButton
                  className="pub-menu-modal animate-none! gap-0 overflow-hidden rounded-[1.75rem] border border-(--pub-line) bg-white p-0 shadow-[0_32px_80px_-28px_rgba(1,35,96,0.55)] data-[state=open]:zoom-in-100! data-[state=closed]:zoom-out-100! **:data-[slot=dialog-close]:rounded-full **:data-[slot=dialog-close]:bg-[#c9d7ec] **:data-[slot=dialog-close]:text-[#012360] **:data-[slot=dialog-close]:hover:bg-[#b7c9e3]"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.78) 45%, rgba(255,255,255,0.88) 100%), url("${OYO_MAP_BG}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }}
                >
                  <DialogTitle className="sr-only">Navigate LAPS</DialogTitle>

                  <div className="pub-hub-stage relative z-0 flex h-full min-h-0 items-center justify-center px-1.5 py-8">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute -left-6 -top-8 size-32 rounded-full bg-[rgba(13,53,125,0.12)] blur-3xl"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute -bottom-8 -right-4 size-36 rounded-full bg-[rgba(56,189,248,0.14)] blur-3xl"
                    />

                    <svg
                      aria-hidden
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      viewBox="0 0 360 300"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="hub-spoke-l" x1="1" y1="0.5" x2="0" y2="0.5">
                          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.2" />
                        </linearGradient>
                        <linearGradient id="hub-spoke-r" x1="0" y1="0.5" x2="1" y2="0.5">
                          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                      <path d="M132 150 C102 150, 72 72, 48 48" stroke="url(#hub-spoke-l)" strokeWidth="1.25" />
                      <path d="M132 150 C104 150, 74 122, 48 112" stroke="url(#hub-spoke-l)" strokeWidth="1.25" />
                      <path d="M132 150 C104 150, 74 178, 48 188" stroke="url(#hub-spoke-l)" strokeWidth="1.25" />
                      <path d="M132 150 C102 150, 72 228, 48 252" stroke="url(#hub-spoke-l)" strokeWidth="1.25" />
                      <path d="M228 150 C258 150, 288 72, 312 48" stroke="url(#hub-spoke-r)" strokeWidth="1.25" />
                      <path d="M228 150 C256 150, 286 122, 312 112" stroke="url(#hub-spoke-r)" strokeWidth="1.25" />
                      <path d="M228 150 C256 150, 286 178, 312 188" stroke="url(#hub-spoke-r)" strokeWidth="1.25" />
                      <path d="M228 150 C258 150, 288 228, 312 252" stroke="url(#hub-spoke-r)" strokeWidth="1.25" />
                    </svg>

                    <div className="pub-hub-side pub-hub-side-l" aria-label="Main pages">
                      {hubLeft.map((link, i) => (
                        <HubNode
                          key={link.to}
                          {...link}
                          side="l"
                          index={i}
                          onNavigate={() => setMenuOpen(false)}
                        />
                      ))}
                    </div>

                    <div className="pub-hub-core pub-menu-link relative z-10 flex w-41 flex-col items-center px-3 py-3 text-center sm:w-51 sm:px-4 sm:py-3.5">
                      <span className="rounded-full bg-[rgba(13,53,125,0.08)] px-2 py-0.5 font-mono text-[9px] font-medium tracking-tight text-(--pub-brand)">
                        {"{laps}"}
                      </span>
                      <h2 className="mt-2 font-display text-[0.95rem] font-bold leading-snug tracking-tight text-(--pub-ink) sm:text-[1.1rem]">
                        Everything LAPS In One place.
                      </h2>
                      <div className="mt-2.5 flex w-full flex-col items-stretch gap-3">
                        <Link
                          to={session ? portal : "/register"}
                          onClick={() => setMenuOpen(false)}
                          className="pub-hub-join inline-flex h-7 items-center justify-center rounded-full bg-[#012360] px-3.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(1,35,96,0.55)] transition hover:brightness-110 sm:h-8 sm:px-4"
                        >
                          {session ? "Open portal" : "Join LAPS"}
                        </Link>
                        {!session ? (
                          <Link
                            to="/login"
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex h-7 items-center justify-center gap-1.5 rounded-full border border-[#012360]/20 bg-[#c9d7ec] px-3.5 text-[11px] font-semibold text-[#012360] transition hover:bg-[#b7c9e3] sm:h-8 sm:px-4"
                          >
                            <KeyRound className="size-3.5" strokeWidth={2} />
                            Login
                          </Link>
                        ) : null}
                      </div>
                      <BrandLogo seal className="mt-2 size-6 opacity-90 sm:size-7" />
                    </div>

                    <div className="pub-hub-side pub-hub-side-r" aria-label="More pages">
                      {hubRight.map((link, i) => (
                        <HubNode
                          key={link.to}
                          {...link}
                          side="r"
                          index={i + 4}
                          onNavigate={() => setMenuOpen(false)}
                        />
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <PubAos>
        <main>
          <Outlet />
        </main>
        <PublicFooter />
      </PubAos>
    </div>
  );
}
