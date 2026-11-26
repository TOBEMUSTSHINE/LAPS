import { Link, NavLink } from "react-router";
import BrandLogo from "@/components/global/BrandLogo";
import Notifications from "@/components/navigation/Notifications";
import AccountMenu from "@/components/navigation/AccountMenu";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";
import { adminTabsForRole } from "@/components/dashboard/admin-nav";

export default function DashTopBar({
  user,
}: {
  user: {
    id: string;
    name: string;
    email?: string | null;
    image?: string | null;
    role?: string | null;
  };
}) {
  const role = (user.role as Role) || "admin";
  const links = adminTabsForRole(role);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4 md:px-5">
      <div className="mx-auto flex w-full max-w-350 items-center gap-2 rounded-full border border-black/5 bg-white/90 px-2.5 py-2 shadow-[0_12px_40px_-24px_rgba(20,25,60,0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-card/90 sm:gap-3 sm:px-3">
        <Link
          to="/dashboard"
          className="flex shrink-0 items-center gap-2 pl-0.5 sm:gap-2.5 sm:pl-1"
        >
          <BrandLogo size="sm" seal className="size-9" />
          <span className="hidden leading-tight xl:block">
            <span className="block text-sm font-bold tracking-tight text-foreground">
              LAPS
            </span>
            <span className="block text-[10px] text-muted-foreground">
              Promotion. Preservation. Restoration.
            </span>
          </span>
        </Link>

        {/*
          Centered when links fit; scrollable without clipping the first tab
          (justify-center + overflow hides "Dashboard" on the left).
        */}
        <nav
          className="hidden min-w-0 flex-1 overflow-x-auto scroll-smooth [-ms-overflow-style:none] scrollbar-none lg:block [&::-webkit-scrollbar]:hidden"
          aria-label="Primary"
        >
          <div className="mx-auto flex w-max items-center gap-0.5 px-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                prefetch="render"
                className={({ isActive }) =>
                  cn(
                    "shrink-0 rounded-full px-2.5 py-1.5 text-xs font-medium transition xl:px-3.5 xl:text-sm",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 pl-0.5 sm:gap-2.5">
          <ThemeToggle className="size-9 rounded-full border border-black/5 bg-background/80 dark:border-white/10" />
          <Notifications user={user as never} />
          <AccountMenu
            user={user}
            profileTo={`/profile/${user.id}`}
            logoutRedirectTo="/login"
            surface="desk"
            className="rounded-full py-0.5"
          />
        </div>
      </div>
    </header>
  );
}
