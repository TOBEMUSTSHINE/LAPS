import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomInputProps<T extends FieldValues> extends Omit<
  ComponentProps<typeof Input>,
  "name"
> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  description?: string;
  startIcon?: ReactNode;
  /** Enable show/hide toggle for password fields */
  passwordToggle?: boolean;
  shake?: boolean;
  /** Glass styling for dark register cards */
  tone?: "default" | "glass";
}

export function CustomInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  disabled,
  startIcon,
  passwordToggle,
  shake,
  className,
  type,
  tone = "default",
  ...props
}: CustomInputProps<T>) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password" || passwordToggle;
  const inputType = isPassword ? (visible ? "text" : "password") : type;
  const glass = tone === "glass";

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={fieldState.invalid}
          className={cn("space-y-1.5", shake && "field-shake")}
        >
          {label ? (
            <FieldLabel
              htmlFor={name}
              className={cn(
                "ml-1 text-xs font-bold tracking-widest uppercase",
                glass
                  ? "text-white/55"
                  : "text-slate-500 dark:text-slate-400",
              )}
            >
              {label}
            </FieldLabel>
          ) : null}

          <div className="group relative">
            {startIcon && (
              <div
                className={cn(
                  "pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 transition-colors",
                  glass
                    ? "text-white/45 group-focus-within:text-white/80"
                    : "text-slate-400 group-focus-within:text-primary dark:text-slate-500",
                )}
              >
                {startIcon}
              </div>
            )}

            <Input
              id={name}
              disabled={disabled}
              {...field}
              {...props}
              type={inputType}
              className={cn(
                "w-full rounded-2xl py-6 text-sm shadow-sm transition-all outline-none",
                startIcon ? "pl-12" : "pl-4",
                isPassword ? "pr-12" : "pr-4",
                glass
                  ? "border-white/20 bg-white/12 text-white placeholder:text-white/40 focus-visible:border-white/40 focus-visible:ring-white/20"
                  : null,
                fieldState.invalid &&
                  (glass
                    ? "border-[#ffb4b4]/70 focus-visible:ring-[#ffb4b4]/30"
                    : "border-red-300 focus:border-red-500 focus:ring-red-200 dark:border-red-900 dark:focus:ring-red-900/30"),
                className,
              )}
            />

            {isPassword ? (
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setVisible((v) => !v)}
                className={cn(
                  "absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-full p-1.5 transition",
                  glass
                    ? "text-white/55 hover:bg-white/15 hover:text-white"
                    : "text-slate-400 hover:bg-muted hover:text-foreground",
                )}
                aria-label={visible ? "Hide password" : "Show password"}
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            ) : null}
          </div>

          {description && (
            <p
              className={cn(
                "text-sm",
                glass ? "text-white/55" : "text-muted-foreground",
              )}
            >
              {description}
            </p>
          )}

          {fieldState.invalid && (
            <FieldError
              className={glass ? "text-[#ffb4b4]" : undefined}
              errors={[fieldState.error]}
            />
          )}
        </Field>
      )}
    />
  );
}
