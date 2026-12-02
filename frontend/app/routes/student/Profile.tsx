import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Brain,
  Cake,
  Camera,
  Check,
  IdCard,
  Laptop,
  Loader2,
  LogOut,
  MessageSquareWarning,
  MonitorSmartphone,
  Palette,
  Phone,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutConfirmDialog } from "@/components/navigation/AccountMenu";
import { BirthMonthDayPicker } from "@/components/auth/BirthMonthDayPicker";
import { authClient } from "@/lib/auth-client";
import {
  enforceSingleDevice,
  listAuthSessions,
  revokeAuthSession,
} from "@/lib/api";
import { useUploadThing } from "@/lib/uploadthing";
import { formatWhen, queryError } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { useTheme } from "@/components/provider/theme";
import { useDashboardPalette } from "@/components/provider/dashboard-palette";
import {
  DASHBOARD_SWATCHES,
  type SwatchId,
} from "@/lib/dashboard-palette";
import {
  encodeBirthdayMonthDay,
  formatBirthdayLabel,
  parseBirthdayParts,
} from "@/lib/birthday";
import { cn } from "@/lib/utils";
import LevelChangeCard from "@/components/student/LevelChangeCard";

/** Matches backend PROFILE_IMAGE_COOLDOWN_MS */
const PROFILE_IMAGE_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

export function meta() {
  return [{ title: "Profile · LAPS" }];
}

function initials(name?: string | null) {
  if (!name) return "LC";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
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

export default function StudentProfile() {
  const { data: session } = authClient.useSession();
  const { theme, setTheme } = useTheme();
  const { color, selectColor, resetColors } = useDashboardPalette();
  const client = useQueryClient();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const user = session?.user as NonNullable<typeof session>["user"] & {
    image?: string | null;
    imageUpdatedAt?: string | Date | null;
    phone?: string;
    birthday?: string | null;
    academicLevel?: string;
    matricNumber?: string;
    matricStatus?: string;
    pendingMatricNumber?: string;
    duesStatus?: string;
    aiAccessActive?: boolean;
    isProvisional?: boolean;
  };
  const [birthdayDraft, setBirthdayDraft] = useState("");
  const [savingBirthday, setSavingBirthday] = useState(false);

  useEffect(() => {
    const parts = parseBirthdayParts(user?.birthday);
    if (!parts) {
      setBirthdayDraft("");
      return;
    }
    setBirthdayDraft(
      encodeBirthdayMonthDay(parts.month, parts.day) || "",
    );
  }, [user?.birthday]);

  const saveBirthday = async () => {
    const parts = parseBirthdayParts(birthdayDraft.trim());
    const next =
      parts && encodeBirthdayMonthDay(parts.month, parts.day);
    if (!next) {
      toast.error("Pick your birthday month and day");
      return;
    }
    setSavingBirthday(true);
    try {
      const { error } = await authClient.updateUser({ birthday: next });
      if (error) {
        toast.error(error.message || "Could not save birthday");
        return;
      }
      toast.success("Birthday saved — we’ll celebrate on your day");
      await authClient.getSession();
    } catch (error) {
      toast.error(queryError(error));
    } finally {
      setSavingBirthday(false);
    }
  };

  const lastPhotoAt = user?.imageUpdatedAt
    ? new Date(user.imageUpdatedAt)
    : null;
  const nextPhotoAt =
    lastPhotoAt && !Number.isNaN(lastPhotoAt.getTime())
      ? new Date(lastPhotoAt.getTime() + PROFILE_IMAGE_COOLDOWN_MS)
      : null;
  const canChangePhoto =
    !nextPhotoAt || Date.now() >= nextPhotoAt.getTime();
  const nextPhotoLabel = nextPhotoAt
    ? nextPhotoAt.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const { startUpload, isUploading: isPhotoUploading } = useUploadThing(
    "profileAvatarUploader",
    {
      onClientUploadComplete: async () => {
        toast.success("Profile photo updated");
        await authClient.getSession();
        client.invalidateQueries({ queryKey: ["sessions"] });
      },
      onUploadError: (error) => {
        toast.error(error.message || "Could not update photo");
      },
    },
  );

  const sessions = useQuery({ queryKey: ["sessions"], queryFn: listAuthSessions });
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

  const duesStatus = user?.duesStatus || "unpaid";
  const duesTone =
    duesStatus === "paid"
      ? "success"
      : duesStatus === "pending"
        ? "warning"
        : "danger";
  const matricLabel =
    user?.matricNumber || user?.pendingMatricNumber || "Provisional member";
  const matricStatus =
    user?.matricStatus || (user?.isProvisional ? "provisional" : "confirmed");

  const facts = [
    {
      icon: IdCard,
      label: "Matric",
      value: matricLabel,
      hint: matricStatus,
      tone: "neutral" as const,
    },
    {
      icon: Phone,
      label: "Phone",
      value: user?.phone || "Not added",
      hint: "Contact",
      tone: "neutral" as const,
    },
    {
      icon: Wallet,
      label: "Dues",
      value: duesStatus,
      hint: duesStatus === "paid" ? "Cleared" : "Complete on Dues",
      tone: duesTone,
    },
    {
      icon: Brain,
      label: "AI study",
      value: user?.aiAccessActive ? "Active" : "Locked",
      hint: user?.aiAccessActive
        ? user?.academicLevel || "Unlocked"
        : "After dues verify",
      tone: user?.aiAccessActive ? ("success" as const) : ("neutral" as const),
    },
  ];

  const activeSwatch = DASHBOARD_SWATCHES.find((item) => item.id === color);

  return (
    <DashPage className="profile-bento-page">
      <style>{`
        .profile-bento-page .profile-tile {
          transition:
            transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.35s ease,
            border-color 0.35s ease;
        }
        .profile-bento-page .profile-tile:hover {
          transform: translateY(-3px);
          box-shadow: 0 18px 40px -24px rgba(1, 35, 96, 0.4);
        }
        .profile-bento-grid {
          display: grid;
          gap: 0.75rem;
          grid-template-columns: 1fr;
        }
        @media (min-width: 640px) {
          .profile-bento-grid {
            gap: 0.85rem;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (min-width: 1024px) {
          .profile-bento-grid {
            grid-template-columns: repeat(12, minmax(0, 1fr));
            grid-auto-rows: minmax(0, auto);
          }
        }
        .profile-shimmer {
          background: linear-gradient(
            110deg,
            transparent 0%,
            rgba(255,255,255,0.18) 45%,
            transparent 70%
          );
          background-size: 200% 100%;
          animation: profile-shimmer 3.8s ease-in-out infinite;
        }
        @keyframes profile-shimmer {
          0% { background-position: 120% 0; }
          100% { background-position: -40% 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .profile-shimmer {
            animation: none !important;
          }
          .profile-bento-page .profile-tile:hover {
            transform: none;
          }
        }
      `}</style>

      <PageHeader
        title="Your profile"
        subtitle="Membership, appearance, and the devices signed into LAPS."
      />

      <div className="profile-bento-grid">
        {/* Hero identity */}
        <DashCard
          accent
          delay={40}
          className="profile-tile relative overflow-hidden! sm:col-span-2 lg:col-span-8"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(circle at 92% 8%, rgba(255,255,255,0.38), transparent 40%), radial-gradient(circle at 8% 90%, rgba(255,255,255,0.12), transparent 35%)",
            }}
          />
          <div className="profile-shimmer pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="flex size-16 items-center justify-center overflow-hidden rounded-[22px] bg-white/15 text-xl font-semibold tracking-tight text-primary-foreground ring-1 ring-white/25 sm:size-19 sm:text-2xl">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "Profile"}
                      className="size-full object-cover"
                    />
                  ) : (
                    initials(user?.name)
                  )}
                </div>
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
                  onClick={() => {
                    if (!canChangePhoto) {
                      toast.message(
                        `You can change your photo again on ${nextPhotoLabel}.`,
                      );
                      return;
                    }
                    photoInputRef.current?.click();
                  }}
                  className={cn(
                    /* Light chip on accent hero — primary-on-primary was invisible */
                    "absolute -bottom-1 -right-1 z-10 flex size-8 items-center justify-center rounded-full border border-white/80 bg-white text-primary shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45)] transition",
                    canChangePhoto && !isPhotoUploading
                      ? "hover:scale-105 hover:bg-white"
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
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">
                  Student member
                </p>
                <h2 className="truncate text-2xl font-semibold tracking-tight text-primary-foreground sm:text-3xl">
                  {user?.name || "Member"}
                </h2>
                <p className="mt-1 truncate text-sm text-primary-foreground/80">
                  {user?.email}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-primary-foreground backdrop-blur-sm">
                    {user?.academicLevel || "Level TBA"}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold capitalize text-primary-foreground backdrop-blur-sm">
                    Matric · {matricStatus}
                  </span>
                </div>
                {!canChangePhoto && nextPhotoLabel ? (
                  <p className="mt-2 text-[11px] text-primary-foreground/65">
                    Photo change available {nextPhotoLabel}
                  </p>
                ) : (
                  <p className="mt-2 text-[11px] text-primary-foreground/65">
                    JPEG, PNG, or WebP · max 2MB · once every 30 days
                  </p>
                )}
              </div>
            </div>
          </div>
        </DashCard>

        {/* Membership pulse */}
        <DashCard
          delay={90}
          className="profile-tile relative flex flex-col justify-between gap-4 overflow-hidden sm:col-span-2 lg:col-span-4"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1"
            style={{ backgroundImage: "var(--dash-gradient)" }}
          />
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Membership
              </p>
              <StatusPill tone={duesTone}>{duesStatus} dues</StatusPill>
            </div>
            <Link
              to="/app/ai-study"
              className={cn(
                "group/ai flex items-start gap-3 rounded-[18px] border border-black/5 bg-linear-to-br from-primary/[0.07] via-muted/40 to-transparent px-3.5 py-3.5 transition duration-300 dark:border-white/10 dark:from-primary/15 dark:via-white/4",
                "hover:border-primary/25 hover:shadow-[0_12px_28px_-18px_rgba(1,35,96,0.45)]",
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition duration-300 group-hover/ai:scale-105">
                <Brain className="size-5" strokeWidth={2.25} />
              </span>
              <div className="min-w-0 pt-0.5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold tracking-tight">AI Study</p>
                  <StatusPill
                    tone={user?.aiAccessActive ? "success" : "neutral"}
                  >
                    {user?.aiAccessActive ? "On" : "Off"}
                  </StatusPill>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {user?.aiAccessActive
                    ? `Active for ${user?.academicLevel || "your academic level"}.`
                    : "Verify association dues to unlock AI Study for your level."}
                </p>
              </div>
            </Link>
            <Link
              to="/app/complaints"
              className={cn(
                "group/complaint flex items-start gap-3 rounded-[18px] border border-black/5 bg-linear-to-br from-[#f7e6ec]/80 via-muted/30 to-transparent px-3.5 py-3.5 transition duration-300 dark:border-white/10 dark:from-primary/10 dark:via-white/4",
                "hover:border-primary/25 hover:shadow-[0_12px_28px_-18px_rgba(1,35,96,0.45)]",
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#012360] text-white shadow-sm transition duration-300 group-hover/complaint:scale-105">
                <MessageSquareWarning className="size-5" strokeWidth={2.25} />
              </span>
              <div className="min-w-0 pt-0.5">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold tracking-tight">
                    Anonymous complaints
                  </p>
                  <StatusPill tone="neutral">Private</StatusPill>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Give feedback about the department — your identity stays hidden
                  from admins.
                </p>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            Session theme stays on this device
          </div>
        </DashCard>

        {/* Fact tiles */}
        {facts.map((fact, index) => (
          <DashCard
            key={fact.label}
            delay={120 + index * 45}
            className="profile-tile group/fact space-y-3 lg:col-span-3"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-9 items-center justify-center rounded-2xl bg-primary/10 text-primary transition duration-300 group-hover/fact:scale-110 group-hover/fact:bg-primary/15">
                <fact.icon className="size-4" />
              </span>
              <StatusPill tone={fact.tone}>{fact.hint}</StatusPill>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {fact.label}
              </p>
              <p className="mt-1 truncate text-base font-semibold capitalize tracking-tight">
                {fact.value}
              </p>
            </div>
          </DashCard>
        ))}

        {/* Birthday */}
        <DashCard
          delay={280}
          className="profile-tile space-y-3 sm:col-span-2 lg:col-span-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <Cake className="size-4 text-primary" />
                <h2 className="text-base font-semibold tracking-tight">
                  Birthday
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Month and day only — LAPS greets you with a postcard on your day.
              </p>
            </div>
            {user?.birthday ? (
              <StatusPill tone="success">
                {formatBirthdayLabel(user.birthday) || "Saved"}
              </StatusPill>
            ) : (
              <StatusPill tone="warning">Not set</StatusPill>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <BirthMonthDayPicker
              className="min-w-0 flex-1"
              value={birthdayDraft}
              onChange={setBirthdayDraft}
              label=""
              description="Month and day only."
            />
            <Button
              type="button"
              className="h-12 shrink-0 rounded-full sm:mb-0"
              disabled={savingBirthday || !birthdayDraft}
              onClick={() => void saveBirthday()}
            >
              {savingBirthday ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Save
            </Button>
          </div>
        </DashCard>

        {/* Level change */}
        <LevelChangeCard
          currentLevel={user?.academicLevel}
          delay={300}
          className="profile-tile sm:col-span-2 lg:col-span-5"
        />

        {/* Dashboard color */}
        <DashCard
          delay={340}
          className="profile-tile flex flex-col space-y-4 sm:col-span-2 lg:col-span-7"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <Palette className="size-4 text-primary" />
                <h2 className="text-base font-semibold tracking-tight">
                  Dashboard color
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                One color themes cards, charts, pills, and buttons across your
                student app.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 rounded-full"
              onClick={resetColors}
            >
              Reset
            </Button>
          </div>

          {activeSwatch ? (
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-black/5 bg-muted/70 px-2.5 py-1 text-xs font-medium dark:border-white/10">
              <span
                className="size-3.5 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: activeSwatch.hex }}
              />
              Active · {activeSwatch.label}
            </span>
          ) : null}

          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {DASHBOARD_SWATCHES.map((swatch) => {
              const selected = color === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.label}
                  aria-pressed={selected}
                  onClick={() => selectColor(swatch.id as SwatchId)}
                  className={cn(
                    "relative aspect-square rounded-2xl border transition duration-200",
                    selected
                      ? "scale-[1.06] border-foreground/30 shadow-md ring-2 ring-primary/50"
                      : "border-black/5 opacity-90 hover:scale-[1.04] hover:opacity-100 dark:border-white/10",
                  )}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {selected ? (
                    <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/25 text-white">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                  ) : null}
                  <span className="sr-only">{swatch.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className="mt-auto rounded-[18px] border border-dashed border-primary/20 p-3.5 transition duration-300"
            style={{ backgroundImage: "var(--dash-gradient)" }}
          >
            <p className="text-[11px] font-medium text-muted-foreground">
              Live preview
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                Primary
              </span>
              <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
                Secondary
              </span>
              <span className="rounded-full border border-primary/20 bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground">
                Accent
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10"
            >
              <div
                className="h-full w-2/3 rounded-full transition-all duration-500"
                style={{ backgroundColor: "var(--primary)" }}
              />
            </div>
          </div>
        </DashCard>

        {/* Appearance */}
        <DashCard
          delay={380}
          className="profile-tile flex flex-col space-y-4 sm:col-span-2 lg:col-span-4"
        >
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Appearance mode
            </h2>
            <p className="text-xs text-muted-foreground">
              Light, dark, or follow the system.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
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
                  "rounded-2xl border px-3 py-3 text-sm font-semibold transition duration-200",
                  theme === option.id
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-black/5 bg-muted/60 text-foreground hover:-translate-y-0.5 hover:bg-muted dark:border-white/10 dark:bg-white/5",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-auto space-y-2">
            <div className="rounded-2xl bg-muted/70 px-3 py-3 text-sm dark:bg-white/5">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="size-4 text-primary" />
                Tip
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Your dashboard color is private to your account on this
                device.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full rounded-full text-destructive hover:text-destructive"
              onClick={() => setConfirmLogout(true)}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </DashCard>

        {/* Devices */}
        <DashCard
          delay={420}
          className="profile-tile space-y-4 sm:col-span-2 lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <MonitorSmartphone className="size-4 text-primary" />
                <h2 className="text-base font-semibold tracking-tight">
                  Signed-in devices
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Revoke anything you do not recognize.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => single.mutate()}
              disabled={single.isPending}
            >
              Keep only this device
            </Button>
          </div>

          {sessions.isError && (
            <p className="text-sm text-destructive">
              {queryError(sessions.error)}
            </p>
          )}

          <div className="grid gap-2.5">
            {(sessions.data ?? []).map((item, index) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-[18px] border border-black/5 bg-muted/50 px-3 py-3 transition duration-300 hover:border-primary/20 hover:bg-muted/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/[0.07]"
                style={{
                  animation: `profile-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${460 + index * 50}ms both`,
                }}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Laptop className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">
                        {item.current ? "This device" : deviceKind(item.userAgent)}
                      </p>
                      {item.current ? (
                        <StatusPill tone="success">Active</StatusPill>
                      ) : null}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {browserLabel(item.userAgent)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.ipAddress || "IP hidden"} ·{" "}
                      {formatWhen(item.createdAt)}
                    </p>
                  </div>
                </div>
                {!item.current && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-full"
                    onClick={() => revoke.mutate(item.id)}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            ))}
            {sessions.isSuccess && (sessions.data?.length ?? 0) === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No other sessions found.
              </p>
            ) : null}
          </div>
        </DashCard>
      </div>

      <LogoutConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        redirectTo="/"
      />
    </DashPage>
  );
}
