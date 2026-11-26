import { useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BadgeCheck,
  Camera,
  Check,
  Copy,
  IdCard,
  KeyRound,
  Laptop,
  Loader2,
  LogOut,
  Mail,
  MonitorSmartphone,
  Phone,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  enforceSingleDevice,
  getUserById,
  listAuthSessions,
  revokeAuthSession,
} from "@/lib/api";
import { useUploadThing } from "@/lib/uploadthing";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogoutConfirmDialog } from "@/components/navigation/AccountMenu";
import { useTheme } from "@/components/provider/theme";
import {
  DashCard,
  DashPage,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { displayStatusConfig } from "@/components/users/statusBadge";
import type { User as Member } from "@/types";
import { displayPhone } from "@/lib/nigerianPhone";
import { formatWhen, queryError } from "@/components/laps/format";
import { roleLabel as formatRoleLabel } from "@/lib/roles";
import { cn } from "@/lib/utils";

/** Matches backend PROFILE_IMAGE_COOLDOWN_MS */
const PROFILE_IMAGE_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

export function meta() {
  return [{ title: "Profile · LAPS" }];
}

function browserLabel(agent?: string | null) {
  if (!agent) return "Unknown browser";
  if (/Edg\//i.test(agent)) return "Microsoft Edge";
  if (/Chrome\//i.test(agent) && !/Edg\//i.test(agent)) return "Chrome";
  if (/Safari\//i.test(agent) && !/Chrome\//i.test(agent)) return "Safari";
  if (/Firefox\//i.test(agent)) return "Firefox";
  if (/iPhone|iPad/i.test(agent)) return "Safari on iOS";
  if (/Android/i.test(agent)) return "Android browser";
  return agent.slice(0, 48);
}

function deviceKind(agent?: string | null) {
  if (!agent) return "Device";
  if (/iPhone|Android.*Mobile|Mobile/i.test(agent)) return "Phone";
  if (/iPad|Tablet/i.test(agent)) return "Tablet";
  return "Computer";
}

function formatJoined(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const Profile = () => {
  const { id } = useParams<{ id: string }>();
  const client = useQueryClient();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const loggedInUser = session?.user;
  const targetUserId = id || loggedInUser?.id;
  const isOwn = loggedInUser?.id === targetUserId;
  const [copied, setCopied] = useState<"id" | "phone" | "email" | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const { data: profileUser, isLoading: profileLoading } = useQuery({
    queryKey: ["user", targetUserId],
    queryFn: () => getUserById(targetUserId!),
    enabled: !!targetUserId,
  });

  const sessions = useQuery({
    queryKey: ["sessions"],
    queryFn: listAuthSessions,
    enabled: isOwn,
  });

  const { startUpload, isUploading: isPhotoUploading } = useUploadThing(
    "profileAvatarUploader",
    {
      onClientUploadComplete: async () => {
        toast.success("Profile photo updated");
        await authClient.getSession();
        client.invalidateQueries({ queryKey: ["sessions"] });
        if (targetUserId) {
          client.invalidateQueries({ queryKey: ["user", targetUserId] });
        }
      },
      onUploadError: (error) => {
        toast.error(error.message || "Could not update photo");
      },
    },
  );

  const revoke = useMutation({
    mutationFn: revokeAuthSession,
    onSuccess: () => {
      toast.success("Session revoked");
      client.invalidateQueries({ queryKey: ["sessions"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const single = useMutation({
    mutationFn: enforceSingleDevice,
    onSuccess: (result) => {
      toast.success(result.message);
      client.invalidateQueries({ queryKey: ["sessions"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  if (sessionLoading || profileLoading) {
    return (
      <DashPage className="max-w-6xl">
        <div className="h-10 w-48 animate-pulse rounded-2xl bg-muted/70" />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
          <div className="col-span-2 h-36 animate-pulse rounded-[20px] bg-muted/60 md:col-span-3" />
          <div className="h-36 animate-pulse rounded-[20px] bg-muted/60" />
          <div className="col-span-2 h-28 animate-pulse rounded-[20px] bg-muted/60" />
          <div className="col-span-2 h-28 animate-pulse rounded-[20px] bg-muted/60" />
        </div>
      </DashPage>
    );
  }

  if (!profileUser) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm font-medium text-destructive">
        User not found.
      </div>
    );
  }

  const member = profileUser as Member & {
    imageUpdatedAt?: string | Date | null;
  };
  const statusConf = displayStatusConfig(member);
  const isStudent = member.role === "student";
  const roleLabel = formatRoleLabel(member.role);
  const initials = (member.name || "L")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  const phone = displayPhone(member.phone);
  const matric =
    member.matricNumber ||
    member.pendingMatricNumber ||
    (member.isProvisional ? "Provisional" : undefined);
  const matricDisplay = matric || (isStudent ? "—" : "Staff · no matric");
  const canCopyMatric = Boolean(matric && matric !== "Provisional");

  const imageUpdatedAt = member.imageUpdatedAt
    ? new Date(member.imageUpdatedAt)
    : null;
  const nextPhotoAt =
    imageUpdatedAt && !Number.isNaN(imageUpdatedAt.getTime())
      ? new Date(imageUpdatedAt.getTime() + PROFILE_IMAGE_COOLDOWN_MS)
      : null;
  const canChangePhoto =
    isOwn && (!nextPhotoAt || Date.now() >= nextPhotoAt.getTime());
  const nextPhotoLabel = nextPhotoAt
    ? nextPhotoAt.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const copyValue = async (kind: "id" | "phone" | "email", value?: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      toast.success("Copied");
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      toast.error("Could not copy");
    }
  };

  const openPhotoPicker = () => {
    if (!isOwn) return;
    if (!canChangePhoto) {
      toast.message(
        `You can change your photo again on ${nextPhotoLabel}.`,
      );
      return;
    }
    photoInputRef.current?.click();
  };

  return (
    <DashPage className="max-w-6xl">
      <PageHeader
        title={isOwn ? "My profile" : "Member profile"}
        subtitle={
          isOwn
            ? "Identity, contact, appearance, and devices on this account."
            : `Personal record for ${member.name}.`
        }
      />

      {/* Bento — 2 cols mobile, 4 cols from md; dense, no side rails */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
        {/* Identity — wide */}
        <DashCard
          accent
          delay={40}
          className="relative col-span-2 overflow-hidden p-3.5 md:col-span-3 md:p-4"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              background:
                "radial-gradient(circle at 92% 8%, rgba(255,255,255,0.4), transparent 42%)",
            }}
          />
          <div className="relative flex h-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
              <div className="relative shrink-0">
                <Avatar className="size-14 border-2 border-white/40 sm:size-18">
                  <AvatarImage
                    src={member.image || ""}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-white/15 text-lg font-semibold text-primary-foreground sm:text-xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                {isOwn ? (
                  <>
                    <button
                      type="button"
                      disabled={isPhotoUploading || !canChangePhoto}
                      aria-label={
                        canChangePhoto
                          ? "Add or change profile photo"
                          : `Photo locked until ${nextPhotoLabel}`
                      }
                      title={
                        canChangePhoto
                          ? "Add or change profile photo"
                          : `Photo locked until ${nextPhotoLabel}`
                      }
                      onClick={openPhotoPicker}
                      className={cn(
                        "absolute -bottom-1 -right-1 z-10 flex size-8 items-center justify-center rounded-full border border-white/80 bg-white text-primary shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] transition",
                        canChangePhoto && !isPhotoUploading
                          ? "hover:scale-105"
                          : "cursor-not-allowed opacity-70",
                      )}
                    >
                      {isPhotoUploading ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Camera className="size-3.5" />
                      )}
                    </button>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (!file) return;
                        if (!canChangePhoto) {
                          toast.message(
                            `You can change your photo again on ${nextPhotoLabel}.`,
                          );
                          return;
                        }
                        if (file.size > 2 * 1024 * 1024) {
                          toast.error("Photo must be 2MB or smaller");
                          return;
                        }
                        await startUpload([file]);
                      }}
                    />
                  </>
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground/70 sm:text-xs">
                  {roleLabel}
                </p>
                <h2 className="truncate text-xl font-semibold tracking-tight text-primary-foreground sm:text-2xl">
                  {member.name}
                </h2>
                <p className="mt-0.5 truncate text-xs text-primary-foreground/80 sm:text-sm">
                  {member.email}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-primary-foreground sm:text-[11px]">
                    {statusConf.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-primary-foreground sm:text-[11px]">
                    {member.emailVerified ? (
                      <>
                        <BadgeCheck className="size-3" />
                        Verified
                      </>
                    ) : (
                      "Unverified mail"
                    )}
                  </span>
                </div>
                {isOwn ? (
                  <p className="mt-2 text-[11px] text-primary-foreground/65">
                    {!canChangePhoto && nextPhotoLabel
                      ? `Photo change available ${nextPhotoLabel}`
                      : "Tap the camera · JPEG, PNG, or WebP · max 2MB · once every 30 days"}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </DashCard>

        {/* Matric — companion tile */}
        <DashCard
          delay={60}
          className="col-span-2 flex flex-col gap-2 p-3 md:col-span-1 md:p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Matric
            </p>
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <IdCard className="size-3.5" />
            </span>
          </div>
          <p className="break-all font-mono text-sm font-bold tracking-tight text-foreground sm:text-base">
            {matricDisplay}
          </p>
          {canCopyMatric ? (
            <button
              type="button"
              onClick={() => void copyValue("id", matric)}
              className="inline-flex items-center gap-1.5 self-start text-[11px] font-semibold text-primary underline-offset-2 hover:underline"
            >
              {copied === "id" ? (
                <Check className="size-3" />
              ) : (
                <Copy className="size-3" />
              )}
              {copied === "id" ? "Copied" : "Copy"}
            </button>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              {isStudent ? "Awaiting matric" : "Staff account"}
            </p>
          )}
        </DashCard>

        {/* Contact — phone + email packed; one tile so no tall rail gaps */}
        <DashCard delay={80} className="col-span-2 space-y-2 p-3 md:p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Contact
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 rounded-[14px] bg-muted/60 px-2.5 py-2 dark:bg-white/5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Phone className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Phone
                </p>
                <p className="truncate text-sm font-semibold leading-tight">
                  {phone || "Not on file"}
                </p>
              </div>
              {phone ? (
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full px-2 text-[10px]"
                  >
                    <a href={`tel:${phone.replace(/\s/g, "")}`}>Call</a>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 rounded-full px-2 text-[10px]"
                    onClick={() => void copyValue("phone", phone)}
                  >
                    {copied === "phone" ? "Copied" : "Copy"}
                  </Button>
                </div>
              ) : null}
            </div>
            <div className="flex items-center gap-2.5 rounded-[14px] bg-muted/60 px-2.5 py-2 dark:bg-white/5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Mail className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Email
                </p>
                <p className="truncate text-sm font-semibold leading-tight">
                  {member.email || "—"}
                </p>
              </div>
              {member.email ? (
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full px-2 text-[10px]"
                  >
                    <a href={`mailto:${member.email}`}>Mail</a>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 rounded-full px-2 text-[10px]"
                    onClick={() => void copyValue("email", member.email)}
                  >
                    {copied === "email" ? "Copied" : "Copy"}
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </DashCard>

        {/* Security — spans 2 */}
        <DashCard delay={100} className="col-span-2 space-y-2.5 p-3 md:p-3.5">
          <div>
            <h2 className="text-sm font-semibold tracking-tight">Security</h2>
            <p className="text-[11px] text-muted-foreground">
              Trust signals for this login
            </p>
          </div>
          <ul className="space-y-2">
            <SecurityRow
              icon={member.banned ? ShieldAlert : ShieldCheck}
              label="Access"
              value={member.banned ? "Restricted" : "Clear"}
              tone={member.banned ? "danger" : "success"}
            />
            <SecurityRow
              icon={BadgeCheck}
              label="Email trust"
              value={member.emailVerified ? "Verified" : "Unverified"}
              tone={member.emailVerified ? "success" : "warning"}
            />
            <SecurityRow
              icon={Shield}
              label="Member since"
              value={formatJoined(member.createdAt)}
              tone="neutral"
            />
          </ul>
          {isOwn ? (
            <div className="flex flex-col gap-2 border-t border-black/5 pt-3 dark:border-white/10 sm:flex-row">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="w-full rounded-full sm:flex-1"
              >
                <Link to="/forgot-password">
                  <KeyRound className="size-3.5" />
                  Reset password
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full rounded-full text-destructive hover:text-destructive sm:flex-1"
                onClick={() => setConfirmLogout(true)}
              >
                <LogOut className="size-3.5" />
                Sign out
              </Button>
            </div>
          ) : null}
        </DashCard>

        {/* Student signals — full width when present */}
        {isStudent ? (
          <DashCard delay={140} className="col-span-2 space-y-2.5 p-3 md:col-span-4 md:p-3.5">
            <h2 className="text-sm font-semibold tracking-tight">
              Membership signals
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Level", value: member.academicLevel },
                {
                  label: "Dues",
                  value: (member.duesStatus || "unpaid").replaceAll("_", " "),
                },
                {
                  label: "AI study",
                  value: member.aiAccessActive ? "Active" : "Locked",
                },
                {
                  label: "Matric status",
                  value:
                    member.matricStatus ||
                    (member.isProvisional ? "provisional" : "confirmed"),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {row.label}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold capitalize">
                    {row.value || "—"}
                  </p>
                </div>
              ))}
            </div>
          </DashCard>
        ) : null}

        {isOwn ? (
          <>
            {/* Appearance */}
            <DashCard delay={160} className="col-span-2 space-y-2.5 p-3 md:col-span-2 md:p-3.5">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Appearance
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Theme for this device
                </p>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "light", label: "Light" },
                    { id: "dark", label: "Dark" },
                    { id: "system", label: "System" },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTheme(option.id)}
                    className={cn(
                      "rounded-2xl border px-2 py-2.5 text-xs font-semibold transition sm:text-sm",
                      theme === option.id
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-black/5 bg-muted/60 text-foreground hover:bg-muted dark:border-white/10 dark:bg-white/5",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </DashCard>

            {/* Devices */}
            <DashCard delay={180} className="col-span-2 space-y-2.5 p-3 md:col-span-2 md:p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="mb-0.5 flex items-center gap-1.5">
                    <MonitorSmartphone className="size-3.5 text-primary" />
                    <h2 className="text-sm font-semibold tracking-tight">
                      Devices
                    </h2>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Active sessions
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full text-[11px]"
                  onClick={() => single.mutate()}
                  disabled={single.isPending}
                >
                  This device only
                </Button>
              </div>

              {sessions.isError ? (
                <p className="text-sm text-destructive">
                  {queryError(sessions.error)}
                </p>
              ) : null}

              <div className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
                {(sessions.data ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-muted/50 px-2.5 py-2.5 dark:bg-white/5"
                  >
                    <div className="flex min-w-0 items-start gap-2">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Laptop className="size-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-xs font-semibold sm:text-sm">
                            {item.current
                              ? "This device"
                              : deviceKind(item.userAgent)}
                          </p>
                          {item.current ? (
                            <StatusPill tone="success">Active</StatusPill>
                          ) : null}
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {browserLabel(item.userAgent)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatWhen(item.createdAt)}
                        </p>
                      </div>
                    </div>
                    {!item.current ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-7 shrink-0 rounded-full px-2.5 text-[10px]"
                        onClick={() => revoke.mutate(item.id)}
                      >
                        Revoke
                      </Button>
                    ) : null}
                  </div>
                ))}
                {sessions.isSuccess && (sessions.data?.length ?? 0) === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    No sessions listed.
                  </p>
                ) : null}
              </div>
            </DashCard>
          </>
        ) : null}
      </div>

      {isOwn ? (
        <LogoutConfirmDialog
          open={confirmLogout}
          onOpenChange={setConfirmLogout}
          redirectTo="/login"
        />
      ) : null}
    </DashPage>
  );
};

function SecurityRow({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Shield;
  label: string;
  value: string;
  tone: "success" | "warning" | "danger" | "neutral";
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-[14px] bg-muted/60 px-2.5 py-2 dark:bg-white/5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-3.5" />
        </span>
        <span className="truncate text-xs text-muted-foreground sm:text-sm">
          {label}
        </span>
      </div>
      <StatusPill tone={tone === "neutral" ? "neutral" : tone}>{value}</StatusPill>
    </li>
  );
}

export default Profile;
