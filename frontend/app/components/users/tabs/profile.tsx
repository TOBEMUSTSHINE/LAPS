import {
  Mail,
  Calendar,
  Phone,
  GraduationCap,
  IdCard,
  Wallet,
  Brain,
  type LucideIcon,
} from "lucide-react";
import type { User as UserType } from "@/types";
import { formatOrdinalDate } from "@/components/laps/format";
import { displayPhone } from "@/lib/nigerianPhone";

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-black/5 py-3 last:border-b-0 dark:border-white/10">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 wrap-break-word text-sm font-medium leading-snug text-foreground">
          {value?.trim() ? value : "—"}
        </p>
      </div>
    </div>
  );
}

export default function Profile({ user }: { user: UserType }) {
  const isStudent = user.role === "student";
  const matric =
    user.matricNumber ||
    user.pendingMatricNumber ||
    (user.isProvisional || user.matricStatus === "provisional"
      ? "Provisional"
      : undefined);

  return (
    <div className="space-y-1">
      <InfoRow icon={Mail} label="Email" value={user.email} />
      <InfoRow icon={Phone} label="Phone" value={displayPhone(user.phone)} />
      <InfoRow
        icon={Calendar}
        label="Joined"
        value={formatOrdinalDate(user.createdAt)}
      />
      {isStudent ? (
        <>
          <InfoRow
            icon={GraduationCap}
            label="Academic level"
            value={user.academicLevel}
          />
          <InfoRow icon={IdCard} label="Matric" value={matric} />
          <InfoRow
            icon={IdCard}
            label="Matric status"
            value={
              user.matricStatus ||
              (user.isProvisional ? "provisional" : undefined)
            }
          />
          <InfoRow
            icon={Wallet}
            label="Dues"
            value={user.duesStatus || "unpaid"}
          />
          <InfoRow
            icon={Brain}
            label="AI access"
            value={
              user.aiAccessActive
                ? user.aiAccessExpiresAt
                  ? `Active until ${new Date(user.aiAccessExpiresAt).toLocaleDateString()}`
                  : "Active"
                : "Inactive"
            }
          />
        </>
      ) : null}
    </div>
  );
}
