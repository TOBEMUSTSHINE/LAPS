import {
  Brain,
  GraduationCap,
  IdCard,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  UserIcon,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomInput } from "@/components/global/CustomInput";
import { CustomSelect } from "@/components/global/CustomSelect";
import type { Control } from "react-hook-form";
import type { User } from "@/types";
import type { Role } from "@/types";
import {
  type UserValues,
  ACADEMIC_LEVEL_OPTIONS,
  DUES_STATUS_OPTIONS,
  AI_ACCESS_OPTIONS,
  accountStatusOptions,
} from "./create-user-schema";
import { FieldCard } from "./CreateUserFieldCard";

export function CreateUserProfilePage({
  control,
  isEdit,
}: {
  control: Control<UserValues>;
  isEdit: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5">
      <FieldCard label="Full name" icon={UserIcon}>
        <CustomInput
          control={control}
          name="name"
          label=""
          placeholder="Ada Lovelace"
          startIcon={<UserIcon size={18} />}
        />
      </FieldCard>
      <FieldCard label="Email" icon={Mail}>
        <CustomInput
          control={control}
          name="email"
          label=""
          type="email"
          placeholder="name@student.lcu.edu.ng"
          startIcon={<Mail size={18} />}
        />
      </FieldCard>
      <FieldCard label="Phone" icon={Phone}>
        <CustomInput
          control={control}
          name="phone"
          label=""
          placeholder="080…"
          startIcon={<Phone size={18} />}
        />
      </FieldCard>
      <FieldCard
        label={isEdit ? "New password (optional)" : "Password"}
        icon={Lock}
      >
        <CustomInput
          control={control}
          name="password"
          label=""
          type="password"
          placeholder={isEdit ? "Leave blank to keep current" : "••••••••"}
          startIcon={<Lock size={18} />}
        />
      </FieldCard>
    </div>
  );
}

export function CreateUserMembershipPage({
  control,
}: {
  control: Control<UserValues>;
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <FieldCard label="Academic level" icon={GraduationCap}>
        <CustomSelect
          control={control}
          name="academicLevel"
          label=""
          options={ACADEMIC_LEVEL_OPTIONS}
        />
      </FieldCard>
      <FieldCard label="Matric number" icon={IdCard}>
        <CustomInput
          control={control}
          name="matricNumber"
          label=""
          placeholder="Blank = provisional"
          startIcon={<IdCard size={18} />}
        />
      </FieldCard>
      <FieldCard label="Dues status" icon={Wallet}>
        <CustomSelect
          control={control}
          name="duesStatus"
          label=""
          options={DUES_STATUS_OPTIONS}
        />
      </FieldCard>
      <FieldCard label="AI study access" icon={Brain}>
        <CustomSelect
          control={control}
          name="aiAccessActive"
          label=""
          options={AI_ACCESS_OPTIONS}
        />
      </FieldCard>
    </div>
  );
}

export function CreateUserAccountPage({
  control,
  role,
  isEdit,
  user,
  label,
  isLoading,
}: {
  control: Control<UserValues>;
  role: Role;
  isEdit: boolean;
  user?: User;
  label: string;
  isLoading: boolean;
}) {
  const statusOptions = accountStatusOptions(role);
  return (
    <div className="grid grid-cols-1 gap-2.5">
      <FieldCard label="Account status" icon={ShieldCheck}>
        <CustomSelect
          control={control}
          name="status"
          label=""
          options={statusOptions}
        />
        {isEdit && user?.banned ? (
          <p className="mt-2 text-xs text-muted-foreground">
            This account is currently banned. Use Unban from the student menu to
            restore login access — status here is membership only.
          </p>
        ) : role === "student" ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Ban is a separate action with a duration. Use Graduated or Withdrawn
            for alumni and exits.
          </p>
        ) : null}
      </FieldCard>
      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-3">
        <Button type="submit" className="w-full rounded-full" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEdit ? "Save changes" : `Create ${label.toLowerCase()}`}
        </Button>
      </div>
    </div>
  );
}