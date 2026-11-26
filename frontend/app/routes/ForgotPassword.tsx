import type { Route } from "../+types/root";
import { AlertCircle, ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BrandLogo from "@/components/global/BrandLogo";
import { CustomInput } from "@/components/global/CustomInput";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Forgot password · LAPS" },
    {
      name: "description",
      content: "Request a LAPS password reset link for your association account.",
    },
  ];
}

const schema = z.object({
  email: z.email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: FormValues) => {
    setError("");
    setLoading(true);
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error: resetError } = await authClient.requestPasswordReset({
      email: data.email,
      redirectTo,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message || "Could not send reset email. Try again.");
      return;
    }
    setSent(true);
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
              Password reset
            </p>
          </div>
        </div>

        <h1
          className="mt-5 text-2xl font-bold tracking-tight text-[#012360] sm:text-[1.85rem]"
          style={{
            fontFamily: '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
          }}
        >
          Forgot password
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6b7280]">
          Enter the email on your account. If it matches, we&apos;ll send a
          reset link.
        </p>

        {sent ? (
          <div className="mt-6 space-y-4 rounded-[1.35rem] border border-emerald-200/80 bg-emerald-50/90 p-4 text-sm text-emerald-900">
            <p className="font-semibold">Check your email</p>
            <p className="leading-relaxed text-emerald-800/90">
              If that address is registered, a reset link is on its way. It
              expires in one hour.
            </p>
            <Link
              to="/login"
              className="inline-flex font-semibold text-[#012360] underline-offset-4 hover:underline"
            >
              Return to sign in
            </Link>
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

            <div className="rounded-[1.35rem] border border-[#012360]/08 bg-white/80 p-3.5 shadow-[0_16px_40px_-28px_rgba(1,35,96,0.35)] sm:p-4">
              <CustomInput
                control={form.control}
                name="email"
                label="Email"
                placeholder="Enter your email"
                type="email"
                startIcon={<Mail size={18} />}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-full bg-[#012360] text-[15px] font-semibold text-white shadow-[0_18px_36px_-14px_rgba(1,35,96,0.65)] transition hover:bg-[#0D357D] disabled:opacity-70"
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
