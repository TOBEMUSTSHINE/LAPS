import { Link } from "react-router";
import { Briefcase, Search, Wallet } from "lucide-react";
import BrandLogo from "@/components/global/BrandLogo";
import AccountMenu from "@/components/navigation/AccountMenu";
import Notifications from "@/components/navigation/Notifications";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { canUseOfficerDesk, deskLabelForRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

const actionBtn =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-black/5 bg-background/80 text-foreground transition dark:border-white/10";

export function StudentTopBar({
  id,
  name,
  email,
  image,
  academicLevel,
  matricNumber,
  duesStatus,
  role = "student",
}: {
  id: string;
  name: string;
  email?: string | null;
  image?: string | null;
  academicLevel?: string | null;
  matricNumber?: string | null;
  duesStatus: string;
  role?: string | null;
}) {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4 md:px-5">
      <div className="glass-panel mx-auto flex w-full max-w-350 items-center gap-2 rounded-3xl border border-white/60 bg-white/80 px-2.5 py-2 shadow-[0_12px_40px_-28px_rgba(15,23,42,0.4)] backdrop-blur-xl dark:border-white/10 dark:bg-card/85 sm:gap-3 sm:px-3 sm:py-2.5">
        <Link to="/app" className="flex min-w-0 shrink items-center gap-2 sm:gap-2.5">
          <BrandLogo size="sm" seal className="size-9 shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-semibold tracking-tight text-foreground">
              LAPS
            </p>
            <p className="max-w-22 truncate text-[11px] text-muted-foreground sm:max-w-56">
              {name}
            </p>
          </div>
        </Link>

        <div className="ml-auto hidden flex-1 items-center justify-center md:flex">
          <div className="flex w-full max-w-sm items-center gap-2 rounded-full border border-black/5 bg-background/80 px-3 py-2 text-sm text-muted-foreground dark:border-white/10">
            <Search className="size-3.5" />
            <span className="flex-1">Quick search</span>
            <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </div>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-3.5">
          <Badge
            variant={duesStatus === "paid" ? "default" : "secondary"}
            className="hidden rounded-full capitalize md:inline-flex"
          >
            Dues {duesStatus}
          </Badge>
          {canUseOfficerDesk(role) ? (
            <Link
              to="/dashboard"
              prefetch="intent"
              className={cn(
                actionBtn,
                "border-primary/20 bg-primary/10 text-primary hover:bg-primary/15 sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs sm:font-semibold",
              )}
              aria-label={deskLabelForRole(role)}
              title={deskLabelForRole(role)}
            >
              <Briefcase className="size-4" />
              <span className="hidden lg:inline">{deskLabelForRole(role)}</span>
            </Link>
          ) : null}
          <Link
            to="/app/dues"
            prefetch="intent"
            className={cn(
              actionBtn,
              "border-transparent bg-primary text-primary-foreground hover:opacity-90 sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-xs sm:font-semibold",
            )}
            aria-label="Pay dues"
          >
            <Wallet className="size-4" />
            <span className="hidden sm:inline">Pay dues</span>
          </Link>
          <div className="[&_button]:size-10 [&_button]:rounded-full [&_button]:border [&_button]:border-black/5 [&_button]:bg-background/80 dark:[&_button]:border-white/10">
            <Notifications
              user={
                {
                  id,
                  name,
                  email: email ?? "",
                  image: image ?? undefined,
                  role: role || "student",
                } as never
              }
            />
          </div>
          <ThemeToggle className={actionBtn} />
          <AccountMenu
            user={{
              id,
              name,
              email,
              image,
              role,
              academicLevel,
              matricNumber,
              duesStatus,
            }}
            profileTo="/app/profile"
            logoutRedirectTo="/"
            surface="student"
            className="size-10 border border-black/5 bg-background/80 dark:border-white/10"
          />
        </div>
      </div>
    </header>
  );
}
