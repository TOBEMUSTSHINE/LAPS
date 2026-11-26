import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import {
  CheckCircle2,
  Copy,
  ImagePlus,
  QrCode,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUploadThing } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import { getMyDues, getSettings, submitDuesReceipt } from "@/lib/api";
import { formatWhen, money, queryError } from "@/components/laps/format";
import { DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import AiStudyStyles from "@/routes/protected/laps-ai-study/AiStudyStyles";
import { getDuesPayUrl } from "@/lib/duesPay";

export function meta() {
  return [{ title: "My dues · LAPS" }];
}

function statusTone(status: string) {
  if (status === "verified") return "bg-emerald-50 text-emerald-700";
  if (status === "rejected") return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-800";
}

export default function StudentDues() {
  const client = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const mine = useQuery({ queryKey: ["my-dues"], queryFn: getMyDues });
  const [receiptUrl, setReceiptUrl] = useState("");
  const [reference, setReference] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [uploadPrompt, setUploadPrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bank = settings.data;

  const payUrl = useMemo(() => getDuesPayUrl(), []);

  const { startUpload, isUploading } = useUploadThing("receiptUploader", {
    onUploadProgress: (progress) => {
      setUploadProgress(progress);
    },
    onClientUploadComplete: (files) => {
      setUploadProgress(100);
      setUploadName(null);
      const url = files?.[0]?.ufsUrl || files?.[0]?.url;
      if (url) {
        setReceiptUrl(url);
        toast.success("Receipt uploaded");
      } else {
        toast.error("Upload finished but no file URL was returned");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onUploadError: (error) => {
      setUploadProgress(0);
      setUploadName(null);
      toast.error(error.message || "Upload failed");
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    headers: async () => {
      const current = await authClient.getSession();
      return {
        Authorization: `Bearer ${current.data?.session.token}`,
      };
    },
  });

  async function onReceiptPicked(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image (PNG, JPG, or WEBP)");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be 4MB or smaller");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setUploadName(file.name);
    setUploadProgress(8);
    await startUpload([file]);
  }

  useEffect(() => {
    if (searchParams.get("upload") === "1") {
      setUploadPrompt(true);
      const next = new URLSearchParams(searchParams);
      next.delete("upload");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const latest = mine.data?.[0];
  const history = mine.data ?? [];

  const submit = useMutation({
    mutationFn: () =>
      submitDuesReceipt({
        receiptUrl,
        reference,
        amount: bank?.duesAmount,
        bankName: bank?.bankName,
        academicSession: bank?.duesSession,
        currency: bank?.duesCurrency,
      }),
    onSuccess: () => {
      toast.success("Receipt submitted for verification");
      setReceiptUrl("");
      setReference("");
      client.invalidateQueries({ queryKey: ["my-dues"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  async function copyAccount() {
    if (!bank?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(bank.accountNumber);
      toast.success("Account number copied");
    } catch {
      toast.error("Could not copy account number");
    }
  }

  const detailRows = [
    { label: "Bank", value: bank?.bankName || "Bank pending" },
    { label: "Account name", value: bank?.accountName || "—" },
    {
      label: "Account number",
      value: bank?.accountNumber || "—",
      mono: true,
      copy: Boolean(bank?.accountNumber),
    },
    {
      label: "Amount",
      value: bank ? money(bank.duesAmount, bank.duesCurrency) : "—",
      emphasize: true,
    },
  ];

  return (
    <DashPage className="ai-study-shell min-w-0 gap-3">
      <AiStudyStyles />

      <header className="ai-rise flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-(--ai-muted)">
            Membership clearance
          </p>
          <h1 className="ai-title mt-1 text-2xl sm:text-3xl">My dues</h1>
          <p className="mt-1 max-w-xl text-sm text-(--ai-muted)">
            Transfer once, upload your receipt, and unlock AI Study for your
            level after verification.
          </p>
        </div>
        {latest ? (
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide",
              statusTone(latest.status),
            )}
          >
            Latest · {latest.status}
          </span>
        ) : (
          <span className="rounded-full bg-(--ai-soft) px-3 py-1 text-[11px] font-bold text-(--ai-ink)">
            No receipt yet
          </span>
        )}
      </header>

      {/* One composition: transfer + QR — no side rail gap */}
      <article className="ai-hl-card ai-rise ai-rise-d1 overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(14rem,0.85fr)]">
          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-(--ai-soft) text-(--ai-ink)">
                <Wallet className="size-4" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Transfer details
                </h2>
                <p className="text-[11px] text-(--ai-muted)">
                  {bank?.duesSession
                    ? `Session · ${bank.duesSession}`
                    : "Association account"}
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {detailRows.map((row) => (
                <div
                  key={row.label}
                  className="rounded-2xl bg-(--ai-soft) px-3.5 py-3 dark:bg-white/5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-(--ai-muted)">
                    {row.label}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "truncate text-sm font-bold text-(--ai-ink) dark:text-white",
                        row.mono && "font-mono tracking-wide",
                        row.emphasize && "font-display text-base",
                      )}
                    >
                      {row.value}
                    </p>
                    {row.copy ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 shrink-0 rounded-full px-2 text-(--ai-ink)"
                        onClick={copyAccount}
                      >
                        <Copy className="size-3.5" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            {bank?.duesInstructions ? (
              <p className="text-xs leading-relaxed text-(--ai-muted)">
                {bank.duesInstructions}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-(--ai-muted)">
                Transfer the association due, then upload a clear receipt below
                for verification.
              </p>
            )}
          </div>

          <div className="flex flex-col items-center justify-center gap-3 border-t border-(--ai-line) bg-[linear-gradient(160deg,color-mix(in_oklab,var(--ai-ink)_92%,black),var(--ai-secondary))] p-5 text-center lg:border-l lg:border-t-0 dark:border-white/10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
              <QrCode className="size-3" />
              Scan to pay
            </span>
            <div className="rounded-[1.25rem] bg-white p-2.5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.55)]">
              <img
                alt="Payment QR"
                className="size-40 rounded-xl sm:size-44"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payUrl)}`}
              />
            </div>
            <p className="max-w-56 text-[11px] leading-snug text-white/70">
              Scan to open transfer details, then upload your receipt in LAPS.
            </p>
          </div>
        </div>
      </article>

      {/* Upload — full width, one job */}
      <article
        id="dues-upload"
        className="ai-hl-card ai-rise ai-rise-d2 space-y-4 p-4 sm:p-5 scroll-mt-20"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
              Upload receipt
            </h2>
            <p className="mt-0.5 text-[11px] text-(--ai-muted)">
              Drag and drop your transfer screenshot or tap to browse · images
              up to 4MB
            </p>
          </div>
          <span className="rounded-full bg-[color-mix(in_oklab,var(--ai-gold)_22%,white)] px-2.5 py-1 text-[10px] font-bold text-[#7a5308]">
            Step 2
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div>
            {!receiptUrl ? (
              <div className="space-y-3">
                <label
                  htmlFor="dues-receipt-file"
                  className={cn(
                    "flex w-full cursor-pointer flex-col items-center justify-center rounded-[1.35rem] border-2 border-dashed px-4 py-9 text-center transition",
                    "border-[color-mix(in_oklab,var(--ai-ink)_22%,transparent)] bg-[color-mix(in_oklab,var(--ai-ink)_4%,white)] hover:border-[color-mix(in_oklab,var(--ai-ink)_40%,transparent)]",
                    "dark:border-white/20 dark:bg-white/5",
                    isUploading && "pointer-events-none opacity-80",
                  )}
                >
                  <Upload className="size-10 text-(--ai-ink)/70 dark:text-white/70" />
                  <p className="mt-3 text-sm font-semibold text-(--ai-ink) dark:text-white">
                    {isUploading
                      ? "Uploading your receipt…"
                      : "Drop receipt here or click to upload"}
                  </p>
                  <p className="mt-1 text-xs text-(--ai-muted)">
                    PNG, JPG, or WEBP · max 4MB
                  </p>
                  <span className="mt-4 inline-flex h-10 items-center rounded-full bg-(--ai-ink) px-5 text-sm font-bold text-white">
                    {isUploading ? "Uploading…" : "Choose file"}
                  </span>
                  <input
                    ref={fileInputRef}
                    id="dues-receipt-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={isUploading}
                    onChange={(event) => {
                      void onReceiptPicked(event.target.files);
                    }}
                  />
                </label>

                {isUploading ? (
                  <div className="rounded-[1.2rem] border border-(--ai-line) bg-white/80 px-4 py-3 dark:bg-white/5">
                    <p className="text-xs font-semibold text-(--ai-ink) dark:text-white">
                      Please wait
                      {uploadName ? ` · ${uploadName}` : ""}
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-(--ai-ink) transition-[width] duration-300"
                        style={{
                          width: `${Math.max(8, Math.min(100, uploadProgress || 12))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-center text-[11px] font-semibold tabular-nums text-muted-foreground">
                      {Math.round(uploadProgress || 0)}%
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="overflow-hidden rounded-[1.35rem] border border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <div className="flex items-center justify-between gap-3 border-b border-emerald-200/60 px-4 py-3 dark:border-emerald-500/20">
                  <p className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                    <CheckCircle2 className="size-4" />
                    Receipt ready
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="rounded-full text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setReceiptUrl("");
                      setUploadProgress(0);
                      setUploadName(null);
                    }}
                  >
                    <Trash2 className="mr-1.5 size-3.5" />
                    Replace
                  </Button>
                </div>
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3"
                >
                  <img
                    src={receiptUrl}
                    alt="Uploaded dues receipt"
                    className="mx-auto max-h-52 w-full rounded-xl bg-white/80 object-contain dark:bg-black/20"
                  />
                </a>
              </div>
            )}

            {!receiptUrl && !isUploading ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-(--ai-muted)">
                <ImagePlus className="size-3.5" />
                Clear photo of your bank transfer confirmation works best
              </p>
            ) : null}
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[1.35rem] bg-(--ai-soft) p-4 dark:bg-white/5">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="reference"
                  className="text-[11px] font-bold uppercase tracking-[0.12em] text-(--ai-muted)"
                >
                  Transfer reference
                </Label>
                <Input
                  id="reference"
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  className="h-11 rounded-full border-(--ai-line) bg-white dark:bg-white/10"
                  placeholder="e.g. bank reference / narration"
                />
              </div>
              <p className="text-[11px] leading-relaxed text-(--ai-muted)">
                Optional but helpful for faster verification by the dues
                officer.
              </p>
            </div>
            <Button
              className="ai-cta w-full"
              disabled={!receiptUrl || submit.isPending}
              onClick={() => submit.mutate()}
            >
              {submit.isPending ? "Submitting…" : "Submit for verification"}
            </Button>
          </div>
        </div>
      </article>

      {/* History */}
      <article className="ai-hl-card ai-rise ai-rise-d3 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
            Submission history
          </h2>
          <span className="text-[11px] font-bold text-(--ai-muted)">
            {history.length} total
          </span>
        </div>
        <div className="space-y-1.5">
          {history.map((item) => (
            <div
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-(--ai-soft) px-3.5 py-3 dark:bg-white/5"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-(--ai-ink) dark:text-white">
                  {money(item.amount, item.currency)}
                </p>
                <p className="text-[11px] text-(--ai-muted)">
                  {formatWhen(item.createdAt)}
                </p>
                {item.reviewNote ? (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {item.reviewNote}
                  </p>
                ) : null}
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                  statusTone(item.status),
                )}
              >
                {item.status}
              </span>
            </div>
          ))}
          {history.length === 0 ? (
            <p className="py-8 text-center text-sm text-(--ai-muted)">
              No submissions yet. Upload a receipt after transferring.
            </p>
          ) : null}
        </div>
      </article>

      <Dialog open={uploadPrompt} onOpenChange={setUploadPrompt}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload your payment receipt</DialogTitle>
            <DialogDescription>
              Transfer is done — attach a clear screenshot of the confirmation
              below so a dues officer can verify you.
            </DialogDescription>
          </DialogHeader>
          <Button
            className="ai-cta w-full"
            onClick={() => {
              setUploadPrompt(false);
              document
                .getElementById("dues-upload")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <Upload className="size-4" />
            Continue to upload
          </Button>
        </DialogContent>
      </Dialog>

    </DashPage>
  );
}
