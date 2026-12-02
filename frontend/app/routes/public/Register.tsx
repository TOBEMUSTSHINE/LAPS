import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSessionGate } from "@/lib/use-session-gate";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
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
const SIGNUP_AVATAR_MAX_BYTES = 4 * 1024 * 1024;
const SIGNUP_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export default function Register() {
  const navigate = useNavigate();
  const { session, isPending } = useSessionGate();
  const fileRef = useRef<HTMLInputElement>(null);
  const advancingRef = useRef(false);
  const [step, setStep] = useState(0);
  const [exitDir, setExitDir] = useState<"forward" | "back" | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shakePassword, setShakePassword] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const exiting = exitDir !== null;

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
      form.setValue("image", "", { shouldValidate: true });
      setPreview(null);
      const raw = err.message || "Could not upload photo";
      const message = /filesize|file size|too large/i.test(raw)
        ? "Photo must be JPEG, PNG, or WebP and 4MB or smaller"
        : raw;
      toast.error(message);
      setError(message);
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
    const ok = await registerGoNext(fromStep, form, triggerShake, setError);
    if (!ok) {
      advancingRef.current = false;
      return;
    }

    setExitDir("forward");
    window.setTimeout(() => {
      setStep((s) => Math.min(s + 1, REGISTER_STEPS.length - 1));
      setExitDir(null);
      advancingRef.current = false;
      setError("");
    }, EXIT_MS);
  };

  const goBack = () => {
    if (advancingRef.current || exiting || step === 0) return;
    advancingRef.current = true;
    setError("");
    setExitDir("back");
    window.setTimeout(() => {
      setStep((s) => Math.max(0, s - 1));
      setExitDir(null);
      advancingRef.current = false;
    }, EXIT_MS);
  };

  const uploadSignupPhoto = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    if (!SIGNUP_AVATAR_TYPES.has(file.type)) {
      toast.error("Use a JPEG, PNG, or WebP photo");
      setError("Use a JPEG, PNG, or WebP photo");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size > SIGNUP_AVATAR_MAX_BYTES) {
      toast.error("Photo must be 4MB or smaller");
      setError("Photo must be 4MB or smaller");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    setError("");
    setPreview(URL.createObjectURL(file));
    await startUpload([file]);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setError("");
    if (!values.image?.trim()) {
      setError("Upload a profile photo before creating your account");
      toast.error("Upload a profile photo first");
      return;
    }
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
          if (current.final && !form.getValues("image")) {
            setError("Upload a profile photo before creating your account");
          }
        })}
      >
        <RegisterCardDeck
          steps={REGISTER_STEPS}
          step={step}
          exitDir={exitDir}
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
                startUpload={uploadSignupPhoto}
                fileRef={fileRef}
                onPreviewLocal={setPreview}
              />
            </div>

            {/* Frosted glass footer — Back swipes right, Next swipes left */}
            <div className="mt-4 rounded-[22px] border border-white/15 bg-white/12 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
              {current.final ? (
                <div className="space-y-2">
                  {!imageUrl && !isUploading ? (
                    <p className="text-center text-[11px] text-white/70">
                      Upload a JPEG, PNG, or WebP photo (max 4MB) to continue
                    </p>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={exiting || loading}
                      onClick={goBack}
                      className="h-11 shrink-0 rounded-full border-white/25 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
                    >
                      <ChevronLeft className="size-4" />
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading || isUploading || !imageUrl || exiting}
                      className="h-11 min-w-0 flex-1 rounded-full bg-white text-[#012360] hover:bg-white/90"
                    >
                      {isUploading
                        ? "Uploading photo…"
                        : loading
                          ? "Creating account…"
                          : "Create account"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {step > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={exiting}
                      onClick={goBack}
                      className="h-10 shrink-0 rounded-full border-white/25 bg-white/10 px-3.5 text-white hover:bg-white/20 hover:text-white"
                    >
                      <ChevronLeft className="size-4" />
                      Back
                    </Button>
                  ) : (
                    <p className="min-w-0 flex-1 pl-1 text-xs text-white/55">
                      Tap Next when this step looks right
                    </p>
                  )}
                  <Button
                    type="button"
                    disabled={exiting}
                    onClick={() => void advance(step)}
                    className={cn(
                      "h-10 shrink-0 rounded-full bg-white px-5 text-[#012360] hover:bg-white/90",
                      step > 0 && "ml-auto",
                    )}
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
