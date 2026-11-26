import { useState } from "react";
import { Link } from "react-router";
import { Briefcase, LayoutGrid, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import {
  canAccessStudentApp,
  canUseOfficerDesk,
  deskLabelForRole,
  roleLabel,
} from "@/lib/roles";
import { clearSessionGateCache } from "@/lib/use-session-gate";
import { cn } from "@/lib/utils";

export type AccountUser = {
  id: string;
  name: string;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  academicLevel?: string | null;
  matricNumber?: string | null;
  duesStatus?: string | null;
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  redirectTo = "/login",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  redirectTo?: string;
}) {
  const [pending, setPending] = useState(false);

  const confirmLogout = async () => {
    setPending(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            clearSessionGateCache();
            // Hard redirect immediately so protected layouts never re-run
            // role checks against a cleared session.
            window.location.replace(redirectTo);
          },
          onError: () => {
            toast.error("Could not log out. Try again.");
            setPending(false);
          },
        },
      });
    } catch {
      toast.error("Could not log out. Try again.");
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md rounded-[28px] p-0 overflow-hidden"
        showCloseButton={!pending}
      >
        <div className="p-6 pb-2">
          <DialogHeader>
            <DialogTitle className="text-xl">Log out of LAPS?</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              Are you sure you want to log out? You’ll need to sign in again to
              access your account.
            </DialogDescription>
          </DialogHeader>
        </div>
        <DialogFooter className="border-t-0 bg-transparent px-6 pb-6 pt-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Stay signed in
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="rounded-full"
            disabled={pending}
            onClick={() => void confirmLogout()}
          >
            <LogOut className="size-4" />
            {pending ? "Logging out…" : "Yes, log out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AccountProfileDialog({
  user,
  open,
  onOpenChange,
  profileTo,
  logoutRedirectTo = "/login",
  /** Where this menu is shown — drives the dual student/desk switcher */
  surface = "student",
}: {
  user: AccountUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profileTo: string;
  logoutRedirectTo?: string;
  surface?: "student" | "desk";
}) {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const mark = initials(user.name) || "LC";
  const showDeskSwitch =
    surface === "student" && canUseOfficerDesk(user.role);
  const showStudentSwitch =
    surface === "desk" && canAccessStudentApp(user.role);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-w-[min(100%,20rem)] overflow-hidden rounded-3xl p-0 sm:max-w-sm"
          showCloseButton
        >
          <div className="bg-[#c9d7ec] px-5 pb-5 pt-6 text-[#012360]">
            <DialogHeader className="items-center gap-2 text-center">
              <DialogTitle className="sr-only">Account</DialogTitle>
              <DialogDescription className="sr-only">
                Open your profile or log out
              </DialogDescription>
              <Avatar className="size-14 ring-2 ring-white/70">
                <AvatarImage
                  src={user.image || undefined}
                  alt={user.name}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[#012360]/15 text-sm font-semibold text-[#012360]">
                  {mark}
                </AvatarFallback>
              </Avatar>
              <p className="truncate text-base font-semibold tracking-tight">
                {user.name}
              </p>
              <p className="text-xs capitalize text-[#012360]/70">
                {roleLabel(user.role)}
              </p>
            </DialogHeader>
          </div>

          <div className="grid gap-2 bg-[#f3f4f6] p-3 dark:bg-background">
            {showDeskSwitch ? (
              <Button
                asChild
                className="h-10 w-full rounded-full bg-[#012360] hover:bg-[#0d357d]"
              >
                <Link to="/dashboard" onClick={() => onOpenChange(false)}>
                  <Briefcase className="size-4" />
                  {deskLabelForRole(user.role)}
                </Link>
              </Button>
            ) : null}
            {showStudentSwitch ? (
              <Button
                asChild
                className="h-10 w-full rounded-full bg-[#012360] hover:bg-[#0d357d]"
              >
                <Link to="/app" onClick={() => onOpenChange(false)}>
                  <LayoutGrid className="size-4" />
                  Student app
                </Link>
              </Button>
            ) : null}
            <Button
              asChild
              variant={showDeskSwitch || showStudentSwitch ? "outline" : "default"}
              className={cn(
                "h-10 w-full rounded-full",
                !(showDeskSwitch || showStudentSwitch) &&
                  "bg-[#012360] hover:bg-[#0d357d]",
              )}
            >
              <Link to={profileTo} onClick={() => onOpenChange(false)}>
                <UserRound className="size-4" />
                Open full profile
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-full border-destructive/40 text-destructive hover:text-destructive"
              onClick={() => setConfirmLogout(true)}
            >
              <LogOut className="size-4" />
              Log out
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <LogoutConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        redirectTo={logoutRedirectTo}
      />
    </>
  );
}

/** Avatar button that opens the centered account modal */
export default function AccountMenu({
  user,
  profileTo,
  logoutRedirectTo = "/login",
  surface = "student",
  className,
  avatarClassName,
}: {
  user: AccountUser;
  profileTo: string;
  logoutRedirectTo?: string;
  surface?: "student" | "desk";
  className?: string;
  avatarClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const mark = initials(user.name) || "LC";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center justify-center overflow-hidden rounded-full transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
          className,
        )}
        aria-label="Open account"
      >
        <Avatar
          className={cn(
            "size-9 rounded-full ring-2 ring-primary/10",
            avatarClassName,
          )}
        >
          <AvatarImage
            src={user.image || undefined}
            alt={user.name}
            className="object-cover"
          />
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {mark || <UserRound className="size-4" />}
          </AvatarFallback>
        </Avatar>
      </button>

      <AccountProfileDialog
        user={user}
        open={open}
        onOpenChange={setOpen}
        profileTo={profileTo}
        logoutRedirectTo={logoutRedirectTo}
        surface={surface}
      />
    </>
  );
}
