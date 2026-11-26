import type { Role, User } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import {
  Ban,
  Eye,
  MoreHorizontal,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react";

export function UserRosterCard({
  user,
  role: _role,
  canModerate,
  loading,
  onView,
  onEdit,
  onBan,
  onUnban,
  onDelete,
}: {
  user: User;
  role: Role;
  canModerate: boolean;
  loading: boolean;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onBan: (user: User) => void;
  onUnban: (user: User) => void;
  onDelete: (user: User) => void;
}) {
  void _role;
  const membership = membershipStatusConfig(user.status);
  const display = displayStatusConfig(user);
  const Icon = display.icon;
  const showMembershipBesideBan =
    user.banned && user.status && user.status !== "active";
  const callHref = phoneTelHref(user.phone);
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((n: string) => n[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  return (
    <article className="min-w-0 space-y-3 rounded-[20px] border border-black/6 bg-background/80 p-4 dark:border-white/10">
      <div className="flex items-start gap-3">
        <Avatar className="size-11 shrink-0">
          <AvatarImage src={user.image || ""} />
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-tight">
                {user.name}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 rounded-full"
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
                      onClick={() =>
                        user.banned ? onUnban(user) : onBan(user)
                      }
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
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge
          variant="outline"
          className={cn(
            "gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
            display.color,
          )}
        >
          {Icon ? <Icon size={11} /> : null}
          {display.label}
        </Badge>
        {showMembershipBesideBan ? (
          <Badge
            variant="outline"
            className={cn(
              "gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
              membership.color,
            )}
          >
            {membership.label}
          </Badge>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {callHref ? (
          <Button asChild size="sm" className="rounded-full">
            <a href={callHref}>
              <Phone className="size-3.5" />
              Call
            </a>
          </Button>
        ) : (
          <Button size="sm" className="rounded-full" disabled>
            <Phone className="size-3.5" />
            Call
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          className="rounded-full"
          onClick={() => onView(user)}
        >
          View
        </Button>
      </div>
    </article>
  );
}
