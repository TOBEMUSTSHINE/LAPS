import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getSettings,
  listNewsletterSubscribers,
  updateSettings,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import type { HeroExco, PlatformSettings } from "@/types";
import {
  DashCard,
  DashPage,
  PageHeader,
} from "@/components/dashboard/shell";
import { UploadButton } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Landmark,
  Loader2,
  Mail,
  Save,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EMPTY_EXCO: HeroExco = { name: "", role: "", imageUrl: "" };

function uploadedUrl(
  files?: { ufsUrl?: string | null; url?: string | null }[],
) {
  const file = files?.[0];
  return String(file?.ufsUrl || file?.url || "").trim();
}

function cleanHeroExcos(rows: HeroExco[]) {
  return rows
    .map((row) => ({
      name: row.name.trim(),
      role: row.role.trim(),
      imageUrl: row.imageUrl.trim(),
    }))
    .filter((row) => row.name || row.role || row.imageUrl)
    .slice(0, 7);
}
const ROLE_SUGGESTIONS = [
  "President",
  "Vice President",
  "Public Relations Officer",
  "General Secretary",
  "Financial Secretary",
  "Welfare Director",
  "Academic Director",
];

export function meta() {
  return [{ title: "Association settings · LAPS" }];
}

function SectionCard({
  title,
  description,
  icon: Icon,
  children,
  delay = 0,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
  delay?: number;
}) {
  return (
    <DashCard delay={delay} className="space-y-4 rounded-3xl!">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </DashCard>
  );
}

function FieldCard({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-black/6 bg-muted/30 p-3 dark:border-white/10 dark:bg-white/5",
        className,
      )}
    >
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {hint ? (
          <p className="text-[10px] text-muted-foreground/80">{hint}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

const fieldClass =
  "h-11 rounded-xl border-black/8 bg-background shadow-none dark:border-white/10";

export default function LapsSettings() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const newsletter = useQuery({
    queryKey: ["newsletter-subscribers"],
    queryFn: listNewsletterSubscribers,
  });
  const [form, setForm] = useState<Partial<PlatformSettings>>({});
  const formRef = useRef(form);
  formRef.current = form;

  const publishSettings = (data: PlatformSettings) => {
    queryClient.setQueryData(["settings"], data);
  };

  const hydrateForm = (data: PlatformSettings) => {
    setForm({
      ...data,
      heroExcos: data.heroExcos?.length ? data.heroExcos : [{ ...EMPTY_EXCO }],
    });
  };

  useEffect(() => {
    if (!settings.data) return;
    setForm((prev) => {
      // Seed once — later updates come from persist/save so unsaved edits stay.
      if (Object.keys(prev).length > 0) return prev;
      return {
        ...settings.data,
        heroExcos: settings.data.heroExcos?.length
          ? settings.data.heroExcos
          : [{ ...EMPTY_EXCO }],
      };
    });
  }, [settings.data]);

  const persist = useMutation({
    mutationFn: (patch: Partial<PlatformSettings>) => updateSettings(patch),
    onSuccess: (data) => {
      publishSettings(data);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const setField = <K extends keyof PlatformSettings>(
    key: K,
    value: PlatformSettings[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const excos = form.heroExcos ?? [{ ...EMPTY_EXCO }];

  const persistHeroRows = (rows: HeroExco[], message: string) => {
    const heroExcos = cleanHeroExcos(rows);
    setForm((prev) => ({
      ...prev,
      heroExcos: rows.length ? rows : [{ ...EMPTY_EXCO }],
    }));
    persist.mutate(
      { heroExcos },
      {
        onSuccess: (data) => {
          publishSettings(data);
          setForm((prev) => ({
            ...prev,
            heroExcos: data.heroExcos?.length
              ? data.heroExcos
              : [{ ...EMPTY_EXCO }],
          }));
          toast.success(message);
        },
      },
    );
  };

  const updateExco = (index: number, patch: Partial<HeroExco>) => {
    setForm((prev) => {
      const next = [...(prev.heroExcos ?? [{ ...EMPTY_EXCO }])];
      next[index] = { ...next[index], ...patch };
      return { ...prev, heroExcos: next };
    });
  };

  const setHeroImage = (index: number, imageUrl: string, message: string) => {
    const next = [...(formRef.current.heroExcos ?? [{ ...EMPTY_EXCO }])];
    while (next.length <= index) next.push({ ...EMPTY_EXCO });
    next[index] = { ...next[index], imageUrl };
    persistHeroRows(next, message);
  };

  const moveExco = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= excos.length) return;
    const next = [...excos];
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    persistHeroRows(next, "Hero order updated");
  };

  const removeExco = (index: number) => {
    const next = [...excos];
    next.splice(index, 1);
    persistHeroRows(
      next.length ? next : [{ ...EMPTY_EXCO }],
      "Executive removed",
    );
  };

  const addExco = () => {
    if (excos.length >= 7) {
      toast.error("Coverflow supports up to 7 executives");
      return;
    }
    setForm((prev) => ({
      ...prev,
      heroExcos: [...(prev.heroExcos ?? []), { ...EMPTY_EXCO }],
    }));
  };

  const saveAll = () => {
    persist.mutate(
      {
        ...form,
        duesAmount: Number(form.duesAmount ?? 0),
        heroExcos: cleanHeroExcos(form.heroExcos ?? []),
        learningCardImageUrl: String(form.learningCardImageUrl ?? "").trim(),
        aboutHeroImageUrl: String(form.aboutHeroImageUrl ?? "").trim(),
        aboutCampusImageUrls: (form.aboutCampusImageUrls ?? [])
          .map((url) => String(url ?? "").trim())
          .filter(Boolean)
          .slice(0, 4),
      },
      {
        onSuccess: (data) => {
          hydrateForm(data);
          publishSettings(data);
          toast.success("Settings saved");
        },
      },
    );
  };

  if (settings.isError) {
    return (
      <div className="p-8 text-center font-semibold text-destructive">
        Could not load association settings.
      </div>
    );
  }

  if (settings.isLoading && !settings.data) {
    return (
      <div className="space-y-4 p-1">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-muted/70" />
        <div className="h-40 animate-pulse rounded-3xl bg-muted/60" />
        <div className="h-56 animate-pulse rounded-3xl bg-muted/60" />
      </div>
    );
  }

  const previewAmount = Number(form.duesAmount ?? 0);
  const previewCurrency = form.duesCurrency || "NGN";

  return (
    <DashPage className="min-w-0">
      <PageHeader
        title="Association settings"
        subtitle="Bank details, dues, hero executives, and support contacts."
        action={
          <Button
            className="rounded-full"
            disabled={persist.isPending}
            onClick={saveAll}
          >
            {persist.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {persist.isPending ? "Saving…" : "Save"}
          </Button>
        }
      />

      <div className="grid min-w-0 gap-4 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-8">
          <SectionCard
            icon={Building2}
            title="Identity"
            description="How the association appears on public and member surfaces."
            delay={40}
          >
            <FieldCard label="Association name">
              <Input
                className={fieldClass}
                value={String(form.associationName ?? "")}
                onChange={(e) => setField("associationName", e.target.value)}
                placeholder="LAPS"
              />
            </FieldCard>
          </SectionCard>

          <SectionCard
            icon={Landmark}
            title="Bank account"
            description="Payment destination students see when clearing dues."
            delay={80}
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              <FieldCard label="Bank name">
                <Input
                  className={fieldClass}
                  value={String(form.bankName ?? "")}
                  onChange={(e) => setField("bankName", e.target.value)}
                  placeholder="e.g. Access Bank"
                />
              </FieldCard>
              <FieldCard label="Account name">
                <Input
                  className={fieldClass}
                  value={String(form.accountName ?? "")}
                  onChange={(e) => setField("accountName", e.target.value)}
                  placeholder="LAPS Association"
                />
              </FieldCard>
              <FieldCard label="Account number">
                <Input
                  className={fieldClass}
                  value={String(form.accountNumber ?? "")}
                  onChange={(e) => setField("accountNumber", e.target.value)}
                  placeholder="0123456789"
                  inputMode="numeric"
                />
              </FieldCard>
              <FieldCard label="Bank code" hint="Optional">
                <Input
                  className={fieldClass}
                  value={String(form.bankCode ?? "")}
                  onChange={(e) => setField("bankCode", e.target.value)}
                  placeholder="044"
                />
              </FieldCard>
            </div>
          </SectionCard>

          <SectionCard
            icon={Wallet}
            title="Dues"
            description="Session amount and payment guidance for members."
            delay={120}
          >
            <div className="grid gap-2.5 sm:grid-cols-3">
              <FieldCard label="Amount">
                <Input
                  className={fieldClass}
                  type="number"
                  min={0}
                  value={String(form.duesAmount ?? "")}
                  onChange={(e) =>
                    setField("duesAmount", Number(e.target.value))
                  }
                  placeholder="5000"
                />
              </FieldCard>
              <FieldCard label="Currency">
                <Input
                  className={fieldClass}
                  value={String(form.duesCurrency ?? "")}
                  onChange={(e) => setField("duesCurrency", e.target.value)}
                  placeholder="NGN"
                />
              </FieldCard>
              <FieldCard label="Session">
                <Input
                  className={fieldClass}
                  value={String(form.duesSession ?? "")}
                  onChange={(e) => setField("duesSession", e.target.value)}
                  placeholder="2025/2026"
                />
              </FieldCard>
              <FieldCard label="Payment instructions" className="sm:col-span-3">
                <Textarea
                  className="min-h-27.5 rounded-xl border-black/8 bg-background shadow-none dark:border-white/10"
                  value={String(form.duesInstructions ?? "")}
                  onChange={(e) =>
                    setField("duesInstructions", e.target.value)
                  }
                  placeholder="Tell members how to pay and what to upload as proof."
                />
              </FieldCard>
            </div>
          </SectionCard>

          <SectionCard
            icon={Users}
            title="Hero executives"
            description="Portraits in the public homepage coverflow — President, VP, PRO, and more. Up to 7."
            delay={140}
          >
            <div className="space-y-3">
              {excos.map((exco, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-black/6 bg-muted/30 p-3 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-black/5 bg-background dark:border-white/10">
                      {exco.imageUrl ? (
                        <>
                          <img
                            src={exco.imageUrl}
                            alt=""
                            className="size-full object-cover object-top"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setHeroImage(index, "", "Hero photo removed")
                            }
                            className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                            aria-label="Remove photo"
                          >
                            <X className="size-3" />
                          </button>
                        </>
                      ) : (
                        <div className="flex size-full flex-col items-center justify-center gap-1 px-1 text-center">
                          <ImagePlus className="size-4 text-muted-foreground" />
                          <UploadButton
                            endpoint="imageUploader"
                            onClientUploadComplete={(files) => {
                              const url = uploadedUrl(files);
                              if (url) {
                                setHeroImage(
                                  index,
                                  url,
                                  "Hero photo live on homepage",
                                );
                              }
                            }}
                            onUploadError={(error) => {
                              void toast.error(error.message);
                            }}
                            headers={async () => {
                              const current = await authClient.getSession();
                              return {
                                Authorization: `Bearer ${current.data?.session.token}`,
                              };
                            }}
                            appearance={{
                              button:
                                "ut-ready:bg-primary ut-ready:text-primary-foreground h-7 rounded-full px-2 text-[10px] font-semibold",
                              allowedContent: "hidden",
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Slot {index + 1}
                          {index === Math.floor((excos.length - 1) / 2)
                            ? " · center"
                            : ""}
                        </p>
                        <div className="flex items-center gap-0.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            disabled={index === 0}
                            onClick={() => moveExco(index, -1)}
                          >
                            <ChevronUp className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            disabled={index === excos.length - 1}
                            onClick={() => moveExco(index, 1)}
                          >
                            <ChevronDown className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7 text-destructive"
                            onClick={() => removeExco(index)}
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <Input
                        className={fieldClass}
                        value={exco.name}
                        onChange={(e) =>
                          updateExco(index, { name: e.target.value })
                        }
                        placeholder="Full name"
                      />
                      <Input
                        className={fieldClass}
                        value={exco.role}
                        onChange={(e) =>
                          updateExco(index, { role: e.target.value })
                        }
                        placeholder="e.g. President"
                        list="hero-exco-roles"
                      />
                      {!exco.imageUrl ? null : (
                        <UploadButton
                          endpoint="imageUploader"
                          onClientUploadComplete={(files) => {
                            const url = uploadedUrl(files);
                            if (url) {
                              setHeroImage(
                                index,
                                url,
                                "Hero photo live on homepage",
                              );
                            }
                          }}
                          onUploadError={(error) => {
                            void toast.error(error.message);
                          }}
                          headers={async () => {
                            const current = await authClient.getSession();
                            return {
                              Authorization: `Bearer ${current.data?.session.token}`,
                            };
                          }}
                          appearance={{
                            button:
                              "ut-ready:bg-muted ut-ready:text-foreground h-8 rounded-full px-3 text-xs font-semibold",
                            allowedContent: "hidden",
                          }}
                          content={{ button: "Replace photo" }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <datalist id="hero-exco-roles">
                {ROLE_SUGGESTIONS.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>

              <Button
                type="button"
                variant="outline"
                className="w-full rounded-full"
                disabled={excos.length >= 7}
                onClick={addExco}
              >
                Add executive
              </Button>
            </div>
          </SectionCard>

          <SectionCard
            icon={ImagePlus}
            title="About page photo"
            description="Cover photo on the public About page (replaces the seal logo in the membership showcase)."
            delay={140}
          >
            <div className="rounded-2xl border border-black/6 bg-muted/30 p-3 dark:border-white/10 dark:bg-white/5">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-black/5 bg-background dark:border-white/10">
                {form.aboutHeroImageUrl ? (
                  <>
                    <img
                      src={form.aboutHeroImageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setField("aboutHeroImageUrl", "");
                        persist.mutate(
                          { aboutHeroImageUrl: "" },
                          {
                            onSuccess: (data) => {
                              publishSettings(data);
                              setForm((prev) => ({
                                ...prev,
                                aboutHeroImageUrl:
                                  data.aboutHeroImageUrl ?? "",
                              }));
                              toast.success("About page photo removed");
                            },
                          },
                        );
                      }}
                      className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white"
                      aria-label="Remove About page photo"
                    >
                      <X className="size-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center">
                    <ImagePlus className="size-5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      Upload a campus or association photo for About
                    </p>
                    <UploadButton
                      endpoint="imageUploader"
                      onClientUploadComplete={(files) => {
                        const url = uploadedUrl(files);
                        if (!url) return;
                        setField("aboutHeroImageUrl", url);
                        persist.mutate(
                          { aboutHeroImageUrl: url },
                          {
                            onSuccess: (data) => {
                              publishSettings(data);
                              setForm((prev) => ({
                                ...prev,
                                aboutHeroImageUrl:
                                  data.aboutHeroImageUrl ?? url,
                              }));
                              toast.success("About page photo is live");
                            },
                          },
                        );
                      }}
                      onUploadError={(error) => {
                        void toast.error(error.message);
                      }}
                      headers={async () => {
                        const current = await authClient.getSession();
                        return {
                          Authorization: `Bearer ${current.data?.session.token}`,
                        };
                      }}
                      appearance={{
                        button:
                          "ut-ready:bg-primary ut-ready:text-primary-foreground h-8 rounded-full px-3 text-xs font-semibold",
                        allowedContent: "hidden",
                      }}
                    />
                  </div>
                )}
              </div>
              {form.aboutHeroImageUrl ? (
                <div className="mt-3">
                  <UploadButton
                    endpoint="imageUploader"
                    onClientUploadComplete={(files) => {
                      const url = uploadedUrl(files);
                      if (!url) return;
                      setField("aboutHeroImageUrl", url);
                      persist.mutate(
                        { aboutHeroImageUrl: url },
                        {
                          onSuccess: (data) => {
                            publishSettings(data);
                            setForm((prev) => ({
                              ...prev,
                              aboutHeroImageUrl:
                                data.aboutHeroImageUrl ?? url,
                            }));
                            toast.success("About page photo updated");
                          },
                        },
                      );
                    }}
                    onUploadError={(error) => {
                      void toast.error(error.message);
                    }}
                    headers={async () => {
                      const current = await authClient.getSession();
                      return {
                        Authorization: `Bearer ${current.data?.session.token}`,
                      };
                    }}
                    appearance={{
                      button:
                        "ut-ready:bg-muted ut-ready:text-foreground h-8 rounded-full px-3 text-xs font-semibold",
                      allowedContent: "hidden",
                    }}
                    content={{ button: "Replace image" }}
                  />
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard
            icon={Building2}
            title="About campus gallery"
            description="Photos for the campus card on the About page (up to 4). Leave empty to keep the default Lead City campus photos."
            delay={145}
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => {
                const urls = form.aboutCampusImageUrls ?? [];
                const url = urls[index] ?? "";
                const persistGallery = (next: string[], message: string) => {
                  const cleaned = next
                    .map((item) => String(item ?? "").trim())
                    .filter(Boolean)
                    .slice(0, 4);
                  setField("aboutCampusImageUrls", cleaned);
                  persist.mutate(
                    { aboutCampusImageUrls: cleaned },
                    {
                      onSuccess: (data) => {
                        publishSettings(data);
                        setForm((prev) => ({
                          ...prev,
                          aboutCampusImageUrls:
                            data.aboutCampusImageUrls ?? cleaned,
                        }));
                        toast.success(message);
                      },
                    },
                  );
                };
                return (
                  <div
                    key={index}
                    className="relative aspect-4/3 overflow-hidden rounded-2xl border border-black/6 bg-muted/30 dark:border-white/10 dark:bg-white/5"
                  >
                    {url ? (
                      <>
                        <img
                          src={url}
                          alt=""
                          className="size-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...urls];
                            next.splice(index, 1);
                            persistGallery(next, "Campus photo removed");
                          }}
                          className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white"
                          aria-label={`Remove campus photo ${index + 1}`}
                        >
                          <X className="size-3.5" />
                        </button>
                        <div className="absolute inset-x-2 bottom-2">
                          <UploadButton
                            endpoint="imageUploader"
                            onClientUploadComplete={(files) => {
                              const nextUrl = uploadedUrl(files);
                              if (!nextUrl) return;
                              const next = [...urls];
                              while (next.length <= index) next.push("");
                              next[index] = nextUrl;
                              persistGallery(next, "Campus photo updated");
                            }}
                            onUploadError={(error) => {
                              void toast.error(error.message);
                            }}
                            headers={async () => {
                              const current = await authClient.getSession();
                              return {
                                Authorization: `Bearer ${current.data?.session.token}`,
                              };
                            }}
                            appearance={{
                              button:
                                "ut-ready:bg-white/90 ut-ready:text-foreground h-7 w-full rounded-full px-2 text-[11px] font-semibold",
                              allowedContent: "hidden",
                            }}
                            content={{ button: "Replace" }}
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex size-full flex-col items-center justify-center gap-2 px-3 text-center">
                        <ImagePlus className="size-4 text-muted-foreground" />
                        <p className="text-[11px] text-muted-foreground">
                          Slot {index + 1}
                        </p>
                        <UploadButton
                          endpoint="imageUploader"
                          onClientUploadComplete={(files) => {
                            const nextUrl = uploadedUrl(files);
                            if (!nextUrl) return;
                            if (urls.length >= 4) return;
                            persistGallery(
                              [...urls, nextUrl],
                              "Campus photo added",
                            );
                          }}
                          onUploadError={(error) => {
                            void toast.error(error.message);
                          }}
                          headers={async () => {
                            const current = await authClient.getSession();
                            return {
                              Authorization: `Bearer ${current.data?.session.token}`,
                            };
                          }}
                          appearance={{
                            button:
                              "ut-ready:bg-primary ut-ready:text-primary-foreground h-7 rounded-full px-3 text-[11px] font-semibold",
                            allowedContent: "hidden",
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            icon={BookOpen}
            title="Learning card image"
            description="Cover photo for the Learning library card on the public homepage (shown when no election is live)."
            delay={150}
          >
            <div className="rounded-2xl border border-black/6 bg-muted/30 p-3 dark:border-white/10 dark:bg-white/5">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-black/5 bg-background dark:border-white/10">
                {form.learningCardImageUrl ? (
                  <>
                    <img
                      src={form.learningCardImageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setField("learningCardImageUrl", "");
                        persist.mutate(
                          { learningCardImageUrl: "" },
                          {
                            onSuccess: (data) => {
                              publishSettings(data);
                              setForm((prev) => ({
                                ...prev,
                                learningCardImageUrl:
                                  data.learningCardImageUrl ?? "",
                              }));
                              toast.success("Learning card image removed");
                            },
                          },
                        );
                      }}
                      className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white"
                      aria-label="Remove learning card image"
                    >
                      <X className="size-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center">
                    <ImagePlus className="size-5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      Upload a cover for the learning card
                    </p>
                    <UploadButton
                      endpoint="imageUploader"
                      onClientUploadComplete={(files) => {
                        const url = uploadedUrl(files);
                        if (!url) return;
                        setField("learningCardImageUrl", url);
                        persist.mutate(
                          { learningCardImageUrl: url },
                          {
                            onSuccess: (data) => {
                              publishSettings(data);
                              setForm((prev) => ({
                                ...prev,
                                learningCardImageUrl:
                                  data.learningCardImageUrl ?? url,
                              }));
                              toast.success(
                                "Learning card image live on homepage",
                              );
                            },
                          },
                        );
                      }}
                      onUploadError={(error) => {
                        void toast.error(error.message);
                      }}
                      headers={async () => {
                        const current = await authClient.getSession();
                        return {
                          Authorization: `Bearer ${current.data?.session.token}`,
                        };
                      }}
                      appearance={{
                        button:
                          "ut-ready:bg-primary ut-ready:text-primary-foreground h-8 rounded-full px-3 text-xs font-semibold",
                        allowedContent: "hidden",
                      }}
                    />
                  </div>
                )}
              </div>
              {form.learningCardImageUrl ? (
                <div className="mt-3">
                  <UploadButton
                    endpoint="imageUploader"
                    onClientUploadComplete={(files) => {
                      const url = uploadedUrl(files);
                      if (!url) return;
                      setField("learningCardImageUrl", url);
                      persist.mutate(
                        { learningCardImageUrl: url },
                        {
                          onSuccess: (data) => {
                            publishSettings(data);
                            setForm((prev) => ({
                              ...prev,
                              learningCardImageUrl:
                                data.learningCardImageUrl ?? url,
                            }));
                            toast.success(
                              "Learning card image live on homepage",
                            );
                          },
                        },
                      );
                    }}
                    onUploadError={(error) => {
                      void toast.error(error.message);
                    }}
                    headers={async () => {
                      const current = await authClient.getSession();
                      return {
                        Authorization: `Bearer ${current.data?.session.token}`,
                      };
                    }}
                    appearance={{
                      button:
                        "ut-ready:bg-muted ut-ready:text-foreground h-8 rounded-full px-3 text-xs font-semibold",
                      allowedContent: "hidden",
                    }}
                    content={{ button: "Replace image" }}
                  />
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard
            icon={Mail}
            title="Support"
            description="Public contact is email + Instagram (@laps_lcu). No phone/hotline is shown on the site."
            delay={160}
          >
            <FieldCard
              label="Support email"
              hint="Shown on Home, About, Sponsorship, and Footer. Defaults to contactleadcityphysio@gmail.com when empty."
            >
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className={cn(fieldClass, "pl-10")}
                  type="email"
                  value={String(form.supportEmail ?? "")}
                  onChange={(e) => setField("supportEmail", e.target.value)}
                  placeholder="contactleadcityphysio@gmail.com"
                />
              </div>
            </FieldCard>
            <p className="rounded-2xl border border-black/6 bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/5">
              Instagram is fixed on the public site as{" "}
              <a
                href="https://www.instagram.com/laps_lcu/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-foreground underline-offset-2 hover:underline"
              >
                @laps_lcu
              </a>
              .
            </p>
          </SectionCard>

          <SectionCard
            icon={Mail}
            title="Newsletter"
            description="Emails collected from the public footer newsletter form."
            delay={170}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {newsletter.data?.length ?? 0} active subscriber
                {(newsletter.data?.length ?? 0) === 1 ? "" : "s"}
              </p>
            </div>
            {newsletter.isLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (newsletter.data?.length ?? 0) === 0 ? (
              <p className="rounded-2xl border border-dashed border-black/10 px-4 py-6 text-center text-sm text-muted-foreground dark:border-white/10">
                No newsletter subscribers yet.
              </p>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {newsletter.data!.map((row) => (
                  <li
                    key={row._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-black/6 bg-muted/30 px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5"
                  >
                    <span className="truncate font-medium">{row.email}</span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {row.source || "footer"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="min-w-0 xl:col-span-4">
          <DashCard
            delay={100}
            className="space-y-4 rounded-3xl! xl:sticky xl:top-4"
          >
            <div className="flex items-center gap-2">
              <BadgeCheck className="size-4 text-primary" />
              <h2 className="text-sm font-semibold">Live preview</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              What members see when paying dues.
            </p>

            <div className="rounded-[20px] border border-primary/15 bg-primary/4 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {form.associationName || "LAPS"}
              </p>
              <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">
                {previewCurrency}{" "}
                {Number.isFinite(previewAmount)
                  ? previewAmount.toLocaleString()
                  : "0"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {form.duesSession || "Session not set"}
              </p>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-black/6 bg-muted/30 p-3.5 dark:border-white/10 dark:bg-white/5">
              <PreviewRow label="Bank" value={form.bankName} />
              <PreviewRow label="Account name" value={form.accountName} />
              <PreviewRow label="Account number" value={form.accountNumber} />
              <PreviewRow label="Email" value={form.supportEmail} />
              <PreviewRow label="Instagram" value="@laps_lcu" />
            </div>

            {form.duesInstructions ? (
              <div className="rounded-2xl border border-black/6 bg-background p-3.5 dark:border-white/10">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Instructions
                </p>
                <p className="text-sm leading-relaxed text-foreground/90">
                  {form.duesInstructions}
                </p>
              </div>
            ) : null}

            <Button
              className="w-full rounded-full"
              disabled={persist.isPending}
              onClick={saveAll}
            >
              {persist.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {persist.isPending ? "Saving…" : "Save settings"}
            </Button>
          </DashCard>
        </div>
      </div>
    </DashPage>
  );
}

function PreviewRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[60%] wrap-break-word text-right font-medium">
        {value != null && String(value).trim() ? String(value) : "—"}
      </span>
    </div>
  );
}
