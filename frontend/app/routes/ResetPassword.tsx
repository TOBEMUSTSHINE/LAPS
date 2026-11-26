import type { Route } from "../+types/root";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BrandLogo from "@/components/global/BrandLogo";
import { CustomInput } from "@/components/global/CustomInput";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Reset password · LAPS" },
    {
      name: "description",
      content: "Choose a new password for your LAPS association account.",
    },
  ];
}

const schema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

type FormValues = z.infer<typeof schema>;

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => params.get("token")?.trim() || "", [params]);
  const linkError = params.get("error");

  const [error, setError] = useState(
    linkError ? "This reset link is invalid or has expired." : "",
  );
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = async (data: FormValues) => {
    if (!token) {
      setError("Missing reset token. Request a new link from the sign-in page.");
      return;
    }
    setError("");
    setLoading(true);
    const { error: resetError } = await authClient.resetPassword({
      newPassword: data.password,
      token,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message || "Could not reset password. Try again.");
      return;
    }
    setDone(true);
    window.setTimeout(() => navigate("/login", { replace: true }), 1800);
  };

  return (
    <div className="mx-auto w-full max-w-104">
      <div className="mb-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-full bg-white/50 text-[#012360]/75 shadow-sm backdrop-blur hover:bg-white hover:text-[#012360]"
        >
          <Link to="/login">
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-[#012360]/08 bg-white px-4 py-6 shadow-[0_28px_70px_-36px_rgba(1,35,96,0.45)] sm:rounded-4xl sm:px-8 sm:py-8">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white p-1.5 shadow-[0_10px_24px_-12px_rgba(1,35,96,0.35)] ring-1 ring-[#012360]/8">
            <BrandLogo seal className="size-9" priority />
          </div>
          <div>
            <p
              className="text-base font-bold tracking-tight text-[#012360]"
              style={{
                fontFamily:
                  '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
              }}
            >
              LAPS
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
              New password
            </p>
          </div>
        </div>

        <h1
          className="mt-5 text-2xl font-bold tracking-tight text-[#012360] sm:text-[1.85rem]"
          style={{
            fontFamily: '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
          }}
        >
          Choose a new password
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6b7280]">
          Pick something memorable — at least 8 characters.
        </p>

        {done ? (
          <div className="mt-6 rounded-[1.35rem] border border-emerald-200/80 bg-emerald-50/90 p-4 text-sm text-emerald-900">
            <p className="font-semibold">Password updated</p>
            <p className="mt-1 text-emerald-800/90">
              Taking you back to sign in…
            </p>
          </div>
        ) : (
          <form
            className="mt-5 space-y-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            {error ? (
              <div
                className={cn(
                  "flex items-center gap-3 rounded-2xl border border-red-200/80 bg-red-50/90 p-3 text-sm text-red-700",
                )}
              >
                <AlertCircle size={18} className="shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            ) : null}

            {!token && !linkError ? (
              <p className="text-sm text-[#6b7280]">
                Open the link from your email, or{" "}
                <Link
                  to="/forgot-password"
                  className="font-semibold text-[#012360] underline-offset-4 hover:underline"
                >
                  request a new reset
                </Link>
                .
              </p>
            ) : null}

            <div className="space-y-3 rounded-[1.35rem] border border-[#012360]/08 bg-white/80 p-3.5 shadow-[0_16px_40px_-28px_rgba(1,35,96,0.35)] sm:p-4">
              <CustomInput
                control={form.control}
                name="password"
                label="New password"
                placeholder="Enter new password"
                type="password"
                passwordToggle
                startIcon={<Lock size={18} />}
                disabled={loading || !token}
              />
              <CustomInput
                control={form.control}
                name="confirm"
                label="Confirm password"
                placeholder="Re-enter new password"
                type="password"
                passwordToggle
                startIcon={<Lock size={18} />}
                disabled={loading || !token}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !token}
              className="flex h-12 w-full items-center justify-center rounded-full bg-[#012360] text-[15px] font-semibold text-white shadow-[0_18px_36px_-14px_rgba(1,35,96,0.65)] transition hover:bg-[#0D357D] disabled:opacity-70"
            >
              {loading ? "Saving…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
