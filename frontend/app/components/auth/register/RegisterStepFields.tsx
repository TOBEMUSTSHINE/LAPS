import type { RefObject } from "react";
import { Camera, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomInput } from "@/components/global/CustomInput";
import { BirthMonthDayPicker } from "@/components/auth/BirthMonthDayPicker";
import { ACADEMIC_LEVELS } from "@/components/laps/format";
import type {
  Control,
  FieldErrors,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import type { RegisterFormValues, RegisterStepId } from "./register-schema";

const glassSelect =
  "w-full rounded-2xl border-white/20 bg-white/12 py-6 text-white shadow-sm [&_svg]:text-white/70";

export function RegisterStepFields({
  stepId,
  control,
  watch,
  setValue,
  errors,
  mode,
  shakePassword,
  preview,
  imageUrl,
  isUploading,
  onUploadClick,
  startUpload,
  fileRef,
  onPreviewLocal,
}: {
  stepId: RegisterStepId;
  control: Control<RegisterFormValues>;
  watch: UseFormWatch<RegisterFormValues>;
  setValue: UseFormSetValue<RegisterFormValues>;
  errors: FieldErrors<RegisterFormValues>;
  mode: RegisterFormValues["identityMode"];
  shakePassword: boolean;
  preview: string | null;
  imageUrl: string;
  isUploading: boolean;
  onUploadClick: () => void;
  startUpload: (files: File[]) => Promise<void>;
  fileRef: RefObject<HTMLInputElement | null>;
  onPreviewLocal: (url: string) => void;
}) {
  if (stepId === "name") {
    return (
      <CustomInput
        control={control}
        name="name"
        label="Full name"
        tone="glass"
        autoComplete="name"
        autoFocus
      />
    );
  }

  if (stepId === "email") {
    return (
      <CustomInput
        control={control}
        name="email"
        label="Email"
        type="email"
        tone="glass"
        autoComplete="email"
        autoFocus
      />
    );
  }

  if (stepId === "birthday") {
    return (
      <BirthMonthDayPicker
        variant="inline"
        value={watch("birthday") || ""}
        onChange={(next) =>
          setValue("birthday", next, {
            shouldValidate: true,
            shouldTouch: true,
            shouldDirty: true,
          })
        }
        error={errors.birthday?.message}
      />
    );
  }

  if (stepId === "phone") {
    return (
      <CustomInput
        control={control}
        name="phone"
        label="Nigerian phone"
        placeholder="0803 123 4567"
        inputMode="tel"
        tone="glass"
        autoComplete="tel"
        autoFocus
      />
    );
  }

  if (stepId === "password") {
    return (
      <CustomInput
        control={control}
        name="password"
        label="Password"
        type="password"
        passwordToggle
        tone="glass"
        shake={shakePassword}
        autoComplete="new-password"
        autoFocus
      />
    );
  }

  if (stepId === "confirm") {
    return (
      <CustomInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        type="password"
        passwordToggle
        tone="glass"
        shake={shakePassword}
        autoComplete="new-password"
        autoFocus
      />
    );
  }

  if (stepId === "level") {
    return (
      <div className="space-y-3">
        <p className="text-xs text-white/55">
          Department locked to Physiotherapy for LAPS membership.
        </p>
        <Select
          value={watch("academicLevel") || undefined}
          onValueChange={(value) =>
            setValue("academicLevel", value, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
        >
          <SelectTrigger className={glassSelect}>
            <SelectValue placeholder="Choose your level" />
          </SelectTrigger>
          <SelectContent>
            {ACADEMIC_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {/* Honeypot — hidden from real users */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="website">Website</label>
          <input
            id="website"
            tabIndex={-1}
            autoComplete="off"
            value={watch("website") || ""}
            onChange={(event) =>
              setValue("website", event.target.value, { shouldValidate: false })
            }
          />
        </div>
      </div>
    );
  }

  if (stepId === "identity") {
    return (
      <Select
        value={mode || undefined}
        onValueChange={(value) =>
          setValue("identityMode", value as RegisterFormValues["identityMode"], {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
      >
        <SelectTrigger className={glassSelect}>
          <SelectValue placeholder="Choose matric status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="matric">I have a matric number</SelectItem>
          <SelectItem value="provisional">
            Provisional (matric pending)
          </SelectItem>
        </SelectContent>
      </Select>
    );
  }

  if (stepId === "matric") {
    return (
      <CustomInput
        control={control}
        name="matricNumber"
        label={
          mode === "matric"
            ? "Matric number"
            : "Provisional reference (optional)"
        }
        placeholder={
          mode === "matric" ? "LCU/..." : "Leave blank if you have none yet"
        }
        tone="glass"
        autoFocus
      />
    );
  }

  if (stepId === "photo") {
    return (
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={onUploadClick}
          className="relative flex size-28 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-white/35 bg-white/10 transition hover:border-[#E8A317]/70"
        >
          {preview || imageUrl ? (
            <img
              src={preview || imageUrl}
              alt="Profile preview"
              className="size-full object-cover"
            />
          ) : (
            <UserRound className="size-10 text-white/50" />
          )}
          <span className="absolute right-0.5 bottom-0.5 flex size-9 items-center justify-center rounded-full bg-[#E8A317] text-[#012360] shadow">
            <Camera className="size-4" />
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            await startUpload([file]);
            // Allow re-selecting the same file after a failed attempt.
            event.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={onUploadClick}
          className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
        >
          {isUploading
            ? "Uploading…"
            : imageUrl
              ? "Change photo"
              : "Upload photo"}
        </Button>
        <p className="text-center text-[11px] text-white/55">
          JPEG, PNG, or WebP · max 4MB
        </p>
        {errors.image ? (
          <p className="text-sm text-[#ffb4b4]">{errors.image.message}</p>
        ) : null}
      </div>
    );
  }

  return null;
}
