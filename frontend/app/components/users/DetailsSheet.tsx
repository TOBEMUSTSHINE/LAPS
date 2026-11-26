import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Calendar,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  IdCard,
  Mail,
  Phone,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role, User as UserType } from "@/types";
import { displayStatusConfig, membershipStatusConfig } from "./statusBadge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reviewMatric, setAiAccess, updateUser } from "@/lib/api";
import { toast } from "sonner";
import { formatOrdinalDate } from "@/components/laps/format";
import { displayPhone, phoneTelHref } from "@/lib/nigerianPhone";
import { useSessionGate } from "@/lib/use-session-gate";
import {
  ASSIGNABLE_OFFICER_ROLES,
  roleLabel,
} from "@/lib/roles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserDetailsModalProps {
  user: UserType | null;
  users?: UserType[];
  isOpen: boolean;
  onClose: () => void;
  onUserChange?: (user: UserType) => void;
}

function DetailCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: string | null;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
      <div className="mb-2 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-3.5" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="wrap-break-word text-sm font-semibold leading-snug text-foreground">
        {value?.trim() ? value : "—"}
      </p>
    </div>
  );
}

export function DetailsSheet({
  user,
  users = [],
  isOpen,
  onClose,
  onUserChange,
}: UserDetailsModalProps) {
  const queryClient = useQueryClient();
  const { user: viewer } = useSessionGate();
  const [userIndex, setUserIndex] = useState(0);
  const [detailPage, setDetailPage] = useState(0);
  const canAssignRole =
    viewer?.role === "admin" || viewer?.role === "superadmin";

  const list = useMemo(() => {
    if (users.length) return users;
    return user ? [user] : [];
  }, [users, user]);

  useEffect(() => {
    if (!user || !isOpen) return;
    const index = list.findIndex((item) => item._id === user._id);
    setUserIndex(index >= 0 ? index : 0);
    setDetailPage(0);
  }, [user?._id, isOpen, list]);

  const active = list[userIndex] ?? user;

  const goUser = (next: number) => {
    if (next < 0 || next >= list.length) return;
    setUserIndex(next);
    setDetailPage(0);
    onUserChange?.(list[next]);
  };

  const matricMutation = useMutation({
    mutationFn: (decision: "approve" | "reject") =>
      reviewMatric(active!._id, decision),
    onSuccess: (_, decision) => {
      toast.success(
        decision === "approve"
          ? "Matric confirmed"
          : "Matric flagged for correction",
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const aiMutation = useMutation({
    mutationFn: (enabled: boolean) =>
      setAiAccess(active!._id, { active: enabled }),
    onSuccess: (_, enabled) => {
      toast.success(enabled ? "AI access granted" : "AI access revoked");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const roleMutation = useMutation({
    mutationFn: (nextRole: Role) =>
      updateUser({
        userId: active!._id,
        userData: { role: nextRole },
      }),
    onSuccess: (_, nextRole) => {
      toast.success(
        `Role set to ${roleLabel(nextRole)}. They may need to sign in again.`,
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!active) return null;

  const status = displayStatusConfig(active);
  const membership = membershipStatusConfig(active.status);
  const isStudent = active.role === "student";
  const roleOptions = Array.from(
    new Set<Role>([
      ...ASSIGNABLE_OFFICER_ROLES,
      active.role as Role,
      "superadmin",
    ]),
  );
  const callHref = phoneTelHref(active.phone);
  const matric =
    active.matricNumber ||
    active.pendingMatricNumber ||
    (active.isProvisional || active.matricStatus === "provisional"
      ? "Provisional"
      : undefined);
  const needsMatricReview =
    isStudent &&
    (active.matricStatus === "provisional" ||
      active.matricStatus === "awaiting_confirmation" ||
      active.isProvisional ||
      Boolean(active.pendingMatricNumber));

  const pages = isStudent
    ? (["Contact", "Membership", "Actions"] as const)
    : canAssignRole
      ? (["Contact", "Role"] as const)
      : (["Contact"] as const);
  const pageCount = pages.length;
  const pageLabel = pages[detailPage] ?? pages[0];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
        <div className="border-b px-5 pb-4 pt-5">
          <DialogHeader className="space-y-3 text-left">
            <div className="flex items-center gap-3 pr-6">
              <Avatar className="size-12 shrink-0">
                <AvatarImage src={active.image || ""} />
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {active.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-lg font-semibold">
                  {active.name}
                </DialogTitle>
                <DialogDescription className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="rounded-full capitalize">
                    {roleLabel(active.role)}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`rounded-full ${status.color}`}
                  >
                    {status.label}
                  </Badge>
                  {active.banned && active.status !== "active" ? (
                    <Badge
                      variant="outline"
                      className={`rounded-full ${membership.color}`}
                    >
                      {membership.label}
                    </Badge>
                  ) : null}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="space-y-3 px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {pageLabel}
            </p>
            <p className="text-xs tabular-nums text-muted-foreground">
              Page {detailPage + 1}/{pageCount}
            </p>
          </div>

          {detailPage === 0 ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DetailCard icon={Mail} label="Email" value={active.email} />
              <DetailCard
                icon={Phone}
                label="Phone"
                value={displayPhone(active.phone)}
              />
              <DetailCard
                icon={Calendar}
                label="Joined"
                value={formatOrdinalDate(active.createdAt)}
              />
              {callHref ? (
                <div className="rounded-2xl border border-primary/15 bg-primary/5 p-3 sm:col-span-2">
                  <Button asChild size="sm" className="w-full rounded-full">
                    <a href={callHref}>
                      <Phone className="size-3.5" />
                      Call student
                    </a>
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {detailPage === 1 && isStudent ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DetailCard
                icon={GraduationCap}
                label="Academic level"
                value={active.academicLevel}
              />
              <DetailCard icon={IdCard} label="Matric" value={matric} />
              <DetailCard
                icon={IdCard}
                label="Matric status"
                value={
                  active.matricStatus ||
                  (active.isProvisional ? "provisional" : undefined)
                }
              />
              <DetailCard
                icon={Wallet}
                label="Dues"
                value={active.duesStatus || "unpaid"}
              />
              <DetailCard
                icon={Brain}
                label="AI access"
                value={
                  active.aiAccessActive
                    ? active.aiAccessExpiresAt
                      ? `Active until ${formatOrdinalDate(active.aiAccessExpiresAt)}`
                      : "Active"
                    : "Inactive"
                }
              />
            </div>
          ) : null}

          {detailPage === 2 && isStudent ? (
            <div className="grid grid-cols-1 gap-2.5">
              <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck className="size-3.5" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Matric review
                  </p>
                </div>
                {needsMatricReview ? (
                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      className="rounded-full"
                      disabled={matricMutation.isPending}
                      onClick={() => matricMutation.mutate("approve")}
                    >
                      Confirm matric
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={matricMutation.isPending}
                      onClick={() => matricMutation.mutate("reject")}
                    >
                      Needs correction
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-foreground">
                    No review needed
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Brain className="size-3.5" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    AI study access
                  </p>
                </div>
                <Button
                  size="sm"
                  className="w-full rounded-full"
                  variant={active.aiAccessActive ? "outline" : "default"}
                  disabled={aiMutation.isPending}
                  onClick={() => aiMutation.mutate(!active.aiAccessActive)}
                >
                  {active.aiAccessActive
                    ? "Revoke AI access"
                    : "Grant AI access"}
                </Button>
              </div>

              {canAssignRole ? (
                <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <ShieldCheck className="size-3.5" />
                    </span>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Assign role
                    </p>
                  </div>
                  <p className="mb-2 text-xs text-muted-foreground">
                    Officers keep student app access (AI Study, quizzes, messages).
                  </p>
                  <Select
                    value={active.role}
                    onValueChange={(value) =>
                      roleMutation.mutate(value as Role)
                    }
                    disabled={roleMutation.isPending}
                  >
                    <SelectTrigger className="h-10 w-full rounded-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {roleOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {roleLabel(option)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
            </div>
          ) : null}

          {pageLabel === "Role" && canAssignRole ? (
            <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="size-3.5" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Assign role
                </p>
              </div>
              <Select
                value={active.role}
                onValueChange={(value) => roleMutation.mutate(value as Role)}
                disabled={roleMutation.isPending}
              >
                <SelectTrigger className="h-10 w-full rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {roleLabel(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </div>

        <div className="space-y-2 border-t px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={detailPage <= 0}
              onClick={() => setDetailPage((page) => Math.max(0, page - 1))}
            >
              <ChevronLeft className="size-4" />
              Prev
            </Button>
            <div className="flex items-center gap-1.5">
              {pages.map((_, index) => (
                <button
                  key={pages[index]}
                  type="button"
                  aria-label={`Go to ${pages[index]}`}
                  onClick={() => setDetailPage(index)}
                  className={
                    index === detailPage
                      ? "size-2 rounded-full bg-primary"
                      : "size-2 rounded-full bg-muted-foreground/30"
                  }
                />
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={detailPage >= pageCount - 1}
              onClick={() =>
                setDetailPage((page) => Math.min(pageCount - 1, page + 1))
              }
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {list.length > 1 ? (
            <div className="flex items-center justify-between gap-2 border-t pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full"
                disabled={userIndex <= 0}
                onClick={() => goUser(userIndex - 1)}
              >
                Previous student
              </Button>
              <p className="text-[11px] tabular-nums text-muted-foreground">
                Student {userIndex + 1}/{list.length}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full"
                disabled={userIndex >= list.length - 1}
                onClick={() => goUser(userIndex + 1)}
              >
                Next student
              </Button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
