import type { Route } from "../+types/root";
import {
  Lock,
  Mail,
  ChevronRight,
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { CustomInput } from "@/components/global/CustomInput";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { useCallback, useEffect, useState } from "react";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { seedSessionGateCache, useSessionGate } from "@/lib/use-session-gate";
import { setAuthToken } from "@/lib/auth-token";
import { Link, useNavigate, Navigate, useSearchParams } from "react-router";
import { loginSchema } from "@/components/auth/login.schema";
import BrandLogo from "@/components/global/BrandLogo";
import LoginSuccessModal from "@/components/auth/LoginSuccessModal";
import { enforceSingleDevice } from "@/lib/api";
import { playWelcomeChime } from "@/lib/welcome-chime";
import { cn } from "@/lib/utils";
import { safeAppPath } from "@/lib/duesPay";

const LOGIN_ART = "/login-study.jpg";

const SLIDES = [
  {
    kicker: "Study",
    line: "Notes, past questions, and packs for every physiotherapy level.",
    badge: "Learning library",
  },
  {
    kicker: "Lead",
    line: "Clear dues, cast ballots, and follow live election tallies.",
    badge: "Member portal",
  },
  {
    kicker: "Serve",
    line: "Stay current with programmes and association desk news.",
    badge: "Campus desk",
  },
] as const;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sign in · LAPS" },
    {
      name: "description",
      content:
        "Sign in to the Lead City Association of Physiotherapy Students portal.",
    },
  ];
}

type LoginFormValues = z.infer<typeof loginSchema>;

const Login = () => {
  const [globalError, setGlobalError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [slide, setSlide] = useState(0);
  const [welcome, setWelcome] = useState<{
    name: string;
    to: string;
  } | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session, isPending } = useSessionGate();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const homeFor = (role?: string | null) =>
    !role || role === "student" || role === "user" ? "/app" : "/dashboard";

  const destinationFor = (role?: string | null) =>
    safeAppPath(searchParams.get("next"), homeFor(role));

  const enterDashboard = useCallback(() => {
    if (!welcome) return;
    navigate(welcome.to, { replace: true });
  }, [navigate, welcome]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  // Already signed in (e.g. refresh) — skip modal and go straight in.
  if (!isPending && session && !welcome) {
    return (
      <Navigate
        to={destinationFor((session.user as { role?: string }).role)}
        replace
      />
    );
  }

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const onSubmit = async (data: LoginFormValues) => {
    setGlobalError("");
    setIsLoading(true);
    await authClient.signIn.email(
      {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      },
      {
        onSuccess: async (ctx) => {
          // Capture bearer immediately — iOS WebKit may ignore Set-Cookie.
          const headerToken = ctx.response.headers.get("set-auth-token");
          if (headerToken) setAuthToken(headerToken);
          try {
            await enforceSingleDevice();
          } catch {
            // Older sessions still sign in if single-device enforcement is unavailable.
          }
          const next = await authClient.getSession();
          if (next.data) seedSessionGateCache(next.data);
          const role = next.data?.user.role;
          const name = next.data?.user.name || "";
          playWelcomeChime();
          setWelcome({
            name,
            to: destinationFor(role),
          });
        },
        onError: (ctx) => {
          const message = ctx.error.message || "Incorrect email or password";
          setGlobalError(message);
          triggerShake();
        },
      },
    );
    setIsLoading(false);
  };

  const active = SLIDES[slide];

  return (
    <div className="w-full">
      <LoginSuccessModal
        open={Boolean(welcome)}
        name={welcome?.name}
        onContinue={enterDashboard}
      />

      <div className="overflow-hidden rounded-[1.75rem] border border-[#012360]/08 bg-white shadow-[0_40px_100px_-36px_rgba(1,35,96,0.5)] sm:rounded-[2.35rem]">
        {/* Mobile hero — full-bleed at top of card so the photo shows completely */}
        <div className="relative lg:hidden">
          <img
            src={LOGIN_ART}
            alt=""
            className="h-38 w-full object-cover object-[center_28%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,35,96,0.12)_0%,rgba(1,35,96,0.55)_55%,rgba(1,35,96,0.92)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-3.5">
            <p
              className="text-lg font-bold leading-tight text-white"
              style={{
                fontFamily:
                  '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
              }}
            >
              {active.kicker}. <span className="text-[#E8A317]">Learn.</span>{" "}
              Grow.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          {/* Visual panel — desktop only */}
          <div className="relative hidden min-h-152 overflow-hidden lg:block">
            <img
              src={LOGIN_ART}
              alt=""
              className="absolute inset-0 size-full scale-[1.02] object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,35,96,0.2)_0%,rgba(1,35,96,0.45)_38%,rgba(1,35,96,0.94)_100%)]" />
            <div
              aria-hidden
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(232,163,23,0.35), transparent 35%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.12), transparent 40%)",
              }}
            />

            <div className="absolute right-6 top-6 z-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A317] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#012360] shadow-lg">
                <ShieldCheck className="size-3.5" />
                Secure portal
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 z-2 p-8 xl:p-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
                <GraduationCap className="size-3.5 text-[#E8A317]" />
                {active.badge}
              </span>

              <div className="mt-4 min-h-30">
                <p
                  className="text-[2.55rem] font-bold leading-[1.05] tracking-tight text-white xl:text-[2.85rem]"
                  style={{
                    fontFamily:
                      '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
                  }}
                >
                  {active.kicker}.
                  <span className="text-[#E8A317]"> Learn.</span> Grow.
                </p>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">
                  {active.line}
                </p>
              </div>

              <div className="mt-8 flex flex-nowrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-nowrap items-center gap-3">
                  <div className="flex flex-nowrap items-center gap-2">
                    {SLIDES.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Show message ${i + 1}`}
                        onClick={() => setSlide(i)}
                        className={cn(
                          "h-1.5 shrink-0 rounded-full transition-all duration-300",
                          i === slide
                            ? "w-8 bg-[#E8A317]"
                            : "w-1.5 bg-white/35 hover:bg-white/55",
                        )}
                      />
                    ))}
                  </div>
                  <p className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40 tabular-nums">
                    {String(slide + 1).padStart(2, "0")} /{" "}
                    {String(SLIDES.length).padStart(2, "0")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-nowrap items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() =>
                      setSlide((s) => (s - 1 + SLIDES.length) % SLIDES.length)
                    }
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => setSlide((s) => (s + 1) % SLIDES.length)}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Form panel */}
          <div className="relative flex flex-col justify-center px-3.5 py-5 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
            <div className="relative mx-auto w-full max-w-[24rem]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="rounded-2xl bg-white p-1.5 shadow-[0_10px_24px_-12px_rgba(1,35,96,0.35)] ring-1 ring-[#012360]/8">
                    <BrandLogo seal className="size-9 sm:size-10" priority />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-base font-bold tracking-tight text-[#012360] sm:text-lg"
                      style={{
                        fontFamily:
                          '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
                      }}
                    >
                      LAPS
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
                      Physiotherapy students
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0 rounded-full border border-[#012360]/10 bg-white/80 px-2.5 text-xs font-semibold text-[#012360]/80 shadow-sm hover:bg-white hover:text-[#012360] sm:px-3 sm:text-sm"
                >
                  <Link to="/">
                    <ArrowLeft className="size-3.5" />
                    Back to home
                  </Link>
                </Button>
              </div>

              <h1
                className="mt-4 text-[1.65rem] font-bold tracking-tight text-[#012360] sm:mt-7 sm:text-[2.35rem]"
                style={{
                  fontFamily:
                    '"Syne Variable", "Syne", ui-sans-serif, sans-serif',
                }}
              >
                Welcome back
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-[#6b7280] sm:mt-2">
                Enter your email and password to access your account.
              </p>

              {globalError ? (
                <div
                  className={cn(
                    "mt-3.5 flex items-center gap-3 rounded-2xl border border-red-200/80 bg-red-50/90 p-3 text-sm text-red-700 shadow-sm sm:mt-5 sm:p-3.5",
                    shake && "field-shake",
                  )}
                >
                  <AlertCircle size={18} className="shrink-0" />
                  <span className="font-medium">{globalError}</span>
                </div>
              ) : null}

              <form
                className="mt-4 space-y-3.5 sm:mt-6 sm:space-y-5"
                onSubmit={form.handleSubmit(onSubmit, () => triggerShake())}
              >
                <div className="space-y-3 rounded-[1.25rem] border border-[#012360]/10 bg-white p-3 sm:space-y-4 sm:rounded-3xl sm:p-5">
                  <CustomInput
                    control={form.control}
                    name="email"
                    label="Email"
                    placeholder="Enter your email"
                    type="email"
                    startIcon={<Mail size={18} />}
                    shake={shake}
                    disabled={isLoading}
                  />
                  <CustomInput
                    control={form.control}
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    passwordToggle
                    startIcon={<Lock size={18} />}
                    shake={shake}
                    disabled={isLoading}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 px-0.5">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      disabled={isLoading}
                      onCheckedChange={(checked) =>
                        form.setValue("rememberMe", checked as boolean)
                      }
                      className="border-[#012360]/20 bg-white text-[#012360] data-[state=checked]:border-[#012360] data-[state=checked]:bg-white data-[state=checked]:text-[#012360] [&[data-state=checked]_svg]:animate-[checkbox-bounce_420ms_cubic-bezier(0.34,1.56,0.64,1)]"
                    />
                    <label
                      htmlFor="remember"
                      className="cursor-pointer text-sm font-medium text-[#6b7280]"
                    >
                      Remember me
                    </label>
                  </div>
                  {isLoading ? (
                    <span className="text-sm font-semibold text-[#012360]/35">
                      Forgot Password
                    </span>
                  ) : (
                    <Link
                      to="/forgot-password"
                      className="text-sm font-semibold text-[#012360] underline-offset-4 hover:underline"
                    >
                      Forgot Password
                    </Link>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative flex h-12 w-full items-center justify-between overflow-hidden rounded-full bg-[#012360] py-1.5 pl-6 pr-1.5 text-[15px] font-semibold tracking-tight text-white shadow-[0_18px_36px_-14px_rgba(1,35,96,0.65)] transition-[background-color,box-shadow,transform] duration-300 hover:bg-[#0D357D] hover:shadow-[0_22px_40px_-12px_rgba(1,35,96,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#012360]/35 focus-visible:ring-offset-2 active:animate-[signin-bounce_420ms_cubic-bezier(0.34,1.56,0.64,1)] disabled:pointer-events-none disabled:opacity-70 sm:h-[3.4rem] sm:pl-7"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_20%,rgba(255,255,255,0.12)_45%,transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                  {isLoading ? (
                    <span className="relative flex w-full items-center justify-center gap-2.5 pr-4">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Verifying…
                    </span>
                  ) : (
                    <>
                      <span className="relative">Sign In</span>
                      <span className="relative flex size-9 items-center justify-center rounded-full bg-white text-[#012360] shadow-[0_8px_16px_-8px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-105 sm:size-11">
                        <ChevronRight className="size-4" strokeWidth={2.5} />
                      </span>
                    </>
                  )}
                </button>

                <p className="pt-0.5 text-center text-sm text-[#6b7280] sm:pt-1">
                  Don&apos;t have an account?{" "}
                  {isLoading ? (
                    <span
                      className="cursor-not-allowed font-semibold text-[#012360]/35"
                      aria-disabled="true"
                    >
                      Sign Up
                    </span>
                  ) : (
                    <Link
                      to="/register"
                      className="font-semibold text-[#012360] underline-offset-4 hover:underline"
                    >
                      Sign Up
                    </Link>
                  )}
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
