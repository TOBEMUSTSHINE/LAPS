import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSessionGate } from "@/lib/use-session-gate";
import { useUploadThing } from "@/lib/uploadthing";
import { toast } from "sonner";
import {
  registerSchema,
  REGISTER_STEPS,
  type RegisterFormValues,
} from "@/components/auth/register/register-schema";
import { RegisterCardDeck } from "@/components/auth/register/RegisterCardDeck";
import { RegisterStepFields } from "@/components/auth/register/RegisterStepFields";
import {
  registerGoNext,
  submitRegister,
} from "@/components/auth/register/useRegisterFlow";

export function meta() {
  return [
    { title: "Register · LAPS" },
    {
      name: "description",
      content:
        "Create a student account for the Lead City Association of Physiotherapy Students.",
    },
  ];
}

const EXIT_MS = 460;

export default function Register() {
  const navigate = useNavigate();
  const { session, isPending } = useSessionGate();
  const fileRef = useRef<HTMLInputElement>(null);
  const advancingRef = useRef(false);
  /** After Back, hold auto-swipe until the user edits the card again. */
  const holdAutoRef = useRef(false);
  const holdSnapshotRef = useRef<string | null>(null);
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shakePassword, setShakePassword] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      image: "",
      name: "",
      email: "",
      birthday: "",
      phone: "",
      password: "",
      confirmPassword: "",
      department: "Physiotherapy",
      academicLevel: "",
      identityMode: "" as RegisterFormValues["identityMode"],
      matricNumber: "",
      website: "",
    },
    mode: "onChange",
  });

  const mode = form.watch("identityMode");
  const imageUrl = form.watch("image");
  const current = REGISTER_STEPS[step]!;

  const watchedFields = useWatch({
    control: form.control,
    name: [...current.fields] as (keyof RegisterFormValues)[],
  });

  const { startUpload, isUploading } = useUploadThing("signupAvatarUploader", {
    onClientUploadComplete: (files) => {
      const url = files[0]?.ufsUrl || files[0]?.url;
      if (url) {
        form.setValue("image", url, {
          shouldValidate: true,
          shouldDirty: true,
        });
        setPreview(url);
        toast.success("Photo uploaded");
      }
    },
    onUploadError: (err) => {
      toast.error(err.message || "Could not upload photo");
    },
  });

  const triggerShake = () => {
    setShakePassword(true);
    window.setTimeout(() => setShakePassword(false), 450);
  };

  const advance = async (fromStep: number) => {
    if (advancingRef.current || exiting) return;
    if (fromStep !== step) return;
    if (fromStep >= REGISTER_STEPS.length - 1) return;

    advancingRef.current = true;
    holdAutoRef.current = false;
    holdSnapshotRef.current = null;
    const ok = await registerGoNext(fromStep, form, triggerShake, setError);
    if (!ok) {
      advancingRef.current = false;
      return;
    }

    setExiting(true);
    window.setTimeout(() => {
      setStep((s) => Math.min(s + 1, REGISTER_STEPS.length - 1));
      setExiting(false);
      advancingRef.current = false;
      setError("");
    }, EXIT_MS);
  };

  const goBack = () => {
    if (exiting || step === 0) return;
    advancingRef.current = false;
    holdAutoRef.current = true;
    holdSnapshotRef.current = null;
    setExiting(false);
    setError("");
    setStep((s) => Math.max(0, s - 1));
  };

  // Auto-swipe when the active card's fields become valid after user input.
  useEffect(() => {
    if (current.final || exiting) return;

    const snapshot = JSON.stringify(watchedFields);

    // After Back: stay put until the student changes something on this card.
    if (holdAutoRef.current) {
      if (holdSnapshotRef.current === null) {
        holdSnapshotRef.current = snapshot;
        return;
      }
      if (snapshot === holdSnapshotRef.current) return;
      holdAutoRef.current = false;
      holdSnapshotRef.current = null;
    }

    const dirty = current.fields.some(
      (field) => form.formState.dirtyFields[field],
    );
    const provisionalMatricSkip =
      current.id === "matric" && mode === "provisional";
    if (!dirty && !provisionalMatricSkip) return;

    const delay = current.immediate ? 240 : 720;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (cancelled || advancingRef.current || holdAutoRef.current) return;
        const fields = [...current.fields] as (keyof RegisterFormValues)[];
        if (current.id === "confirm") fields.unshift("password");
        if (current.id === "matric") fields.push("identityMode");

        if (current.id === "matric" && mode === "matric") {
          const matric = String(form.getValues("matricNumber") || "").trim();
          if (!matric) return;
        }

        const ok = await form.trigger(fields);
        if (!ok || cancelled) return;

        await advance(step);
      })();
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- card field watch
  }, [watchedFields, step, current.id, current.immediate, current.final, mode]);

  const onSubmit = async (values: RegisterFormValues) => {
    setError("");
    setLoading(true);
    const result = await submitRegister(
      values,
      setError,
      setStep,
      triggerShake,
    );
    setLoading(false);
    if (result === "ok") navigate("/app");
  };

  if (!isPending && session) {
    return (
      <Navigate
        to={
          (session.user as { role?: string }).role === "student"
            ? "/app"
            : "/dashboard"
        }
        replace
      />
    );
  }

  return (
    <div className="mx-auto w-[95%] max-w-md pb-8 md:max-w-xl lg:max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="rounded-full"
            onClick={goBack}
            disabled={exiting}
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>
        ) : (
          <Button asChild variant="ghost" size="sm" className="rounded-full">
            <Link to="/">
              <ChevronLeft className="size-4" />
              Home
            </Link>
          </Button>
        )}
        <p className="text-xs font-semibold tracking-[0.18em] text-[#012360]/55 uppercase dark:text-white/50">
          Join LAPS
        </p>
        <span className="w-18" aria-hidden />
      </div>

      {error ? (
        <p className="mb-3 rounded-2xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <form
        onSubmit={form.handleSubmit(onSubmit, () => {
          if (current.id === "password" || current.id === "confirm") {
            triggerShake();
          }
        })}
      >
        <RegisterCardDeck
          steps={REGISTER_STEPS}
          step={step}
          exiting={exiting}
        >
          <div className="flex h-full flex-col px-5 pt-5 pb-4">
            <span className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-white/90 uppercase backdrop-blur-md">
              <Star className="size-3 fill-[#E8A317] text-[#E8A317]" />
              {current.badge}
            </span>

            <div className="mt-5 space-y-1.5 text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-[1.65rem]">
                {current.title}
              </h2>
              <p className="text-sm text-white/60">{current.subtitle}</p>
            </div>

            <div className="relative mt-5 min-h-0 flex-1 overflow-y-auto">
              <RegisterStepFields
                stepId={current.id}
                control={form.control}
                watch={form.watch}
                setValue={form.setValue}
                errors={form.formState.errors}
                mode={mode}
                shakePassword={shakePassword}
                preview={preview}
                imageUrl={imageUrl}
                isUploading={isUploading}
                onUploadClick={() => fileRef.current?.click()}
                startUpload={async (files) => {
                  await startUpload(files);
                }}
                fileRef={fileRef}
                onPreviewLocal={setPreview}
              />
            </div>

            {/* Frosted glass footer — like the reference CTA bar */}
            <div className="mt-4 rounded-[22px] border border-white/15 bg-white/12 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
              {current.final ? (
                <Button
                  type="submit"
                  disabled={loading || isUploading || !imageUrl || exiting}
                  className="h-11 w-full rounded-full bg-white text-[#012360] hover:bg-white/90"
                >
                  {loading ? "Creating account…" : "Create account"}
                </Button>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="pl-1 text-xs text-white/55">
                    {current.immediate
                      ? "Picks itself — swipe when ready"
                      : "Fills in · then swipes ahead"}
                  </p>
                  <Button
                    type="button"
                    disabled={exiting}
                    onClick={() => void advance(step)}
                    className="h-10 shrink-0 rounded-full bg-white px-5 text-[#012360] hover:bg-white/90"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          </div>
        </RegisterCardDeck>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link to="/login" className="font-medium text-[#012360] dark:text-[#E8A317]">
          Sign in
        </Link>
      </p>
    </div>
  );
}
