import type { KeyboardEvent, MouseEvent } from "react";
import type { User } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { displayStatusConfig, membershipStatusConfig } from "./statusBadge";
import { phoneTelHref } from "@/lib/nigerianPhone";
import { cn } from "@/lib/utils";
import type { StudentRosterLayout } from "./student-roster-types";
import {
  ArrowUpRight,
  Ban,
  Bot,
  CreditCard,
  Eye,
  GraduationCap,
  IdCard,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react";

function SoftStat({
  icon: Icon,
  label,
  value,
  dense,
}: {
  icon: typeof IdCard;
  label: string;
  value: string;
  dense?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl bg-[#F4F6F9] dark:bg-white/5",
        dense ? "px-2.5 py-2" : "px-3 py-2.5",
      )}
    >
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        <Icon className="size-3 opacity-70" />
        {label}
      </div>
      <p
        className={cn(
          "mt-1 truncate font-semibold capitalize text-foreground",
          dense ? "text-xs" : "text-sm",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function duesProgress(status?: string | null) {
  if (status === "paid") return 100;
  if (status === "pending") return 55;
  return 18;
}

function CardActions({
  user,
  canModerate,
  loading,
  callHref,
  onView,
  onEdit,
  onBan,
  onUnban,
  onDelete,
}: {
  user: User;
  canModerate: boolean;
  loading: boolean;
  callHref: string | null;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onBan: (user: User) => void;
  onUnban: (user: User) => void;
  onDelete: (user: User) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-xl text-muted-foreground hover:bg-[#F4F6F9] dark:hover:bg-white/10"
          aria-label={`Actions for ${user.name}`}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-2xl">
        <DropdownMenuItem onClick={() => onView(user)}>
          <Eye className="size-4" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(user)}>
          <Pencil className="size-4" />
          Edit
        </DropdownMenuItem>
        {callHref ? (
          <DropdownMenuItem asChild>
            <a href={callHref}>
              <Phone className="size-4" />
              Call
            </a>
          </DropdownMenuItem>
        ) : null}
        {canModerate ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={loading}
              onClick={() => (user.banned ? onUnban(user) : onBan(user))}
            >
              <Ban className="size-4" />
              {user.banned ? "Unban" : "Ban"}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              disabled={loading}
              onClick={() => onDelete(user)}
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function StudentRosterCard({
  user,
  layout = "cards",
  canModerate,
  loading,
  onView,
  onEdit,
  onBan,
  onUnban,
  onDelete,
}: {
  user: User;
  layout?: StudentRosterLayout;
  canModerate: boolean;
  loading: boolean;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onBan: (user: User) => void;
  onUnban: (user: User) => void;
  onDelete: (user: User) => void;
}) {
  const membership = membershipStatusConfig(user.status);
  const display = displayStatusConfig(user);
  const showMembershipBesideBan =
    user.banned && user.status && user.status !== "active";
  const callHref = phoneTelHref(user.phone);
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((n: string) => n[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
  const matricLabel =
    user.matricNumber ||
    user.pendingMatricNumber ||
    (user.matricStatus === "provisional" || user.isProvisional
      ? "Provisional"
      : "No matric");
  const progress = duesProgress(user.duesStatus);
  const statusLine = `${display.label}${
    showMembershipBesideBan ? ` · ${membership.label}` : ""
  }`;

  const stop = (e: MouseEvent) => e.stopPropagation();
  const onActivate = () => onView(user);
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onActivate();
    }
  };

  const shell =
    "group relative min-w-0 cursor-pointer bg-white outline-none transition duration-200 shadow-[0_12px_32px_-22px_rgba(15,23,42,0.32)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(1,35,96,0.28)] focus-visible:ring-2 focus-visible:ring-[#012360]/25 dark:bg-card";

  const actions = (
    <div
      className="flex shrink-0 items-center gap-1"
      onClick={stop}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <CardActions
        user={user}
        canModerate={canModerate}
        loading={loading}
        callHref={callHref}
        onView={onView}
        onEdit={onEdit}
        onBan={onBan}
        onUnban={onUnban}
        onDelete={onDelete}
      />
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#012360]/6 text-[#012360] transition group-hover:bg-[#012360] group-hover:text-white dark:bg-white/10 dark:text-blue-100">
        <ArrowUpRight className="size-4" />
      </span>
    </div>
  );

  if (layout === "compact") {
    return (
      <article
        role="button"
        tabIndex={0}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        className={cn(shell, "rounded-[18px] px-3 py-3 sm:px-4")}
      >
        <div className="flex items-center gap-3">
          <Avatar className="size-10 shrink-0">
            <AvatarImage src={user.image || ""} className="object-cover" />
            <AvatarFallback className="bg-[#012360]/8 text-xs font-semibold text-[#012360]">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <span className="text-[11px] text-muted-foreground">
                {user.academicLevel || "Level —"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {matricLabel} · {user.duesStatus || "unpaid"} · AI{" "}
              {user.aiAccessActive ? "on" : "off"}
            </p>
          </div>
          {actions}
        </div>
      </article>
    );
  }

  if (layout === "grid") {
    return (
      <article
        role="button"
        tabIndex={0}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        className={cn(shell, "flex h-full flex-col rounded-3xl p-4")}
      >
        <div className="flex items-start justify-between gap-2">
          <Avatar className="size-14 shrink-0">
            <AvatarImage src={user.image || ""} className="object-cover" />
            <AvatarFallback className="bg-[#012360]/8 text-sm font-semibold text-[#012360]">
              {initials}
            </AvatarFallback>
          </Avatar>
          {actions}
        </div>
        <div className="mt-3 min-w-0 space-y-1">
          <h3 className="truncate text-base font-semibold tracking-tight">
            {user.name}
          </h3>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#012360]/6 px-2 py-0.5 text-[11px] font-medium text-[#012360] dark:bg-white/10 dark:text-blue-100">
            <GraduationCap className="size-3" />
            {user.academicLevel || "Level —"}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2">
          <SoftStat icon={IdCard} label="Matric" value={matricLabel} dense />
          <SoftStat
            icon={CreditCard}
            label="Dues"
            value={user.duesStatus || "unpaid"}
            dense
          />
          <SoftStat
            icon={Bot}
            label="AI study"
            value={user.aiAccessActive ? "Active" : "Off"}
            dense
          />
        </div>
        <div className="mt-auto space-y-1.5 pt-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Dues clearance</span>
            <span className="font-medium tabular-nums text-foreground">
              {progress}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF1F5] dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#012360] dark:bg-blue-400"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onActivate}
      onKeyDown={onKeyDown}
      className={cn(shell, "rounded-3xl p-4 sm:p-5")}
    >
      <div className="flex items-start gap-4">
        <Avatar className="size-14 shrink-0 sm:size-16">
          <AvatarImage src={user.image || ""} className="object-cover" />
          <AvatarFallback className="bg-[#012360]/8 text-sm font-semibold text-[#012360] dark:bg-white/10 dark:text-blue-100">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-base font-semibold tracking-tight">
                  {user.name}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#012360]/6 px-2 py-0.5 text-[11px] font-medium text-[#012360] dark:bg-white/10 dark:text-blue-100">
                  <GraduationCap className="size-3" />
                  {user.academicLevel || "Level —"}
                </span>
              </div>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
              <p className="text-xs text-muted-foreground">{statusLine}</p>
            </div>
            {actions}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <SoftStat icon={IdCard} label="Matric" value={matricLabel} />
            <SoftStat
              icon={CreditCard}
              label="Dues"
              value={user.duesStatus || "unpaid"}
            />
            <SoftStat
              icon={Bot}
              label="AI study"
              value={user.aiAccessActive ? "Active" : "Off"}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Dues clearance</span>
              <span className="font-medium tabular-nums text-foreground">
                {progress}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF1F5] dark:bg-white/10">
              <div
                className="h-full rounded-full bg-[#012360] dark:bg-blue-400"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
