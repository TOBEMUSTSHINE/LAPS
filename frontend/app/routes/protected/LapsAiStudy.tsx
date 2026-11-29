import {
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Bike,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileText,
  FileUp,
  Loader2,
  Plus,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadButton } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import {
  createAiStudy,
  deleteAiStudy,
  deleteFile,
  getAiStudyPages,
  getAiStudyQueue,
  listAiStudy,
  listAiTopicLessons,
  publishAiStudy,
  reprocessAiStudy,
  unpublishAiStudy,
  updateAiStudy,
} from "@/lib/api";
import type { AiStudyMaterial, AiStudyStatus } from "@/types";
import {
  ACADEMIC_LEVELS,
  formatWhen,
  queryError,
} from "@/components/laps/format";
import { DashPage } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import AiStudyStyles from "./laps-ai-study/AiStudyStyles";

export function meta() {
  return [{ title: "LAPS AI study" }];
}

type StatusFilter = "all" | "review" | "published" | "processing" | "failed";
type FormState = ReturnType<typeof emptyForm>;

function isPublished(status: AiStudyStatus) {
  return status === "published" || status === "ready";
}

function isProcessing(status: AiStudyStatus) {
  return (
    status === "uploaded" ||
    status === "queued" ||
    status === "extracting" ||
    status === "analysing" ||
    status === "indexing" ||
    status === "processing"
  );
}

function lessonBadge(status?: string) {
  if (status === "ready") return "Lesson ready";
  if (status === "generating") return "Writing lesson";
  if (status === "failed") return "Lesson failed";
  if (status === "pending") return "Queued";
  return "No lesson yet";
}

function statusLabel(status: AiStudyStatus) {
  if (status === "ready") return "legacy";
  return status.replaceAll("_", " ");
}

function emptyForm() {
  return {
    title: "",
    description: "",
    subject: "",
    academicLevel: ACADEMIC_LEVELS[1] ?? ACADEMIC_LEVELS[0] ?? "",
    fileUrl: "",
    mimeType: "",
    sourceText: "",
  };
}

function DualRing({ outer, inner }: { outer: number; inner: number }) {
  const outerR = 42;
  const innerR = 30;
  const outerC = 2 * Math.PI * outerR;
  const innerC = 2 * Math.PI * innerR;
  const o = Math.min(100, Math.max(0, outer));
  const i = Math.min(100, Math.max(0, inner));

  return (
    <div className="relative mx-auto flex size-30 items-center justify-center">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={outerR} fill="none" stroke="#e7edf5" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={outerR}
          fill="none"
          stroke="#012360"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={outerC}
          strokeDashoffset={outerC - (o / 100) * outerC}
        />
        <circle cx="60" cy="60" r={innerR} fill="none" stroke="#f7e6ec" strokeWidth="7" />
        <circle
          cx="60"
          cy="60"
          r={innerR}
          fill="none"
          stroke="#e8a317"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={innerC}
          strokeDashoffset={innerC - (i / 100) * innerC}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-display text-xl font-bold tabular-nums text-(--ai-ink) dark:text-white">
          {Math.round(o)}%
        </p>
        <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-(--ai-muted)">
          live
        </p>
      </div>
    </div>
  );
}

function WeekActivityBars({ rows }: { rows: AiStudyMaterial[] }) {
  const days = useMemo(() => {
    const labels = ["S", "M", "T", "W", "T", "F", "S"];
    const counts = Array.from({ length: 7 }, () => 0);
    const now = new Date();
    const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    for (const row of rows) {
      const created = new Date(row.createdAt).getTime();
      if (Number.isNaN(created) || created < weekAgo) continue;
      counts[new Date(row.createdAt).getDay()] += 1;
    }
    const max = Math.max(...counts, 1);
    const today = now.getDay();
    return labels.map((label, index) => ({
      label,
      count: counts[index],
      height: Math.max(12, Math.round((counts[index] / max) * 100)),
      active: index === today,
    }));
  }, [rows]);

  return (
    <div className="flex h-28 items-end justify-between gap-1.5">
      {days.map((day, index) => (
        <div
          key={`${day.label}-${index}`}
          className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
        >
          <div className="flex h-20 w-full items-end justify-center">
            <div
              className={cn(
                "w-full max-w-6 rounded-t-lg",
                day.active ? "ai-bar-active" : "ai-bar-idle",
              )}
              style={{ height: `${day.height}%` }}
              title={`${day.count}`}
            />
          </div>
          <span
            className={cn(
              "text-[10px] font-bold",
              day.active ? "text-(--ai-ink)" : "text-(--ai-muted)",
            )}
          >
            {day.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function titleFromFileName(name?: string) {
  if (!name) return "";
  return name
    .replace(/\.(pdf|docx?|txt)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mimeFromUpload(file?: { name?: string; type?: string }) {
  if (file?.type) return file.type;
  const name = (file?.name || "").toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (name.endsWith(".doc")) return "application/msword";
  if (name.endsWith(".txt")) return "text/plain";
  return "application/octet-stream";
}

function fileKindLabel(mimeType?: string) {
  const mime = (mimeType || "").toLowerCase();
  if (mime.includes("pdf")) return "PDF";
  if (mime.includes("word") || mime.includes("officedocument")) return "Word";
  if (mime.startsWith("text/")) return "Text";
  return "Document";
}

function UploadDialog({
  open,
  onOpenChange,
  form,
  setForm,
  levelOptions,
  createPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: FormState;
  setForm: Dispatch<SetStateAction<FormState>>;
  levelOptions: string[];
  createPending: boolean;
  onSubmit: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadName, setUploadName] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setUploading(false);
      setUploadProgress(0);
      setUploadName(null);
    }
  }, [open]);

  const canQueue =
    Boolean(form.title.trim()) &&
    Boolean(form.fileUrl || form.sourceText.trim()) &&
    !createPending &&
    !uploading;

  const missingHint = uploading
    ? null
    : !form.title.trim()
      ? "Add a title to continue"
      : !form.fileUrl && !form.sourceText.trim()
        ? "Attach a document or paste notes"
        : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (uploading || createPending) return;
        onOpenChange(next);
      }}
    >
      <DialogTrigger asChild>
        <Button className="ai-cta px-4 text-sm">
          <Plus className="size-4" />
          Upload material
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="ai-modal-shell flex max-h-[min(94vh,42rem)] max-w-120 flex-col overflow-hidden p-0 sm:max-w-120"
      >
        <div className="ai-modal-hero shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                AI Study
              </p>
              <DialogHeader className="gap-1 p-0 text-left">
                <DialogTitle className="font-display text-xl text-white">
                  New study material
                </DialogTitle>
                <DialogDescription className="text-sm text-white/70">
                  1. Attach a document · 2. Add details · 3. Tap Done
                </DialogDescription>
              </DialogHeader>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!uploading && !createPending) onOpenChange(false);
              }}
              className="inline-flex size-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-40"
              aria-label="Close"
              disabled={uploading || createPending}
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { step: "1", label: "File" },
              { step: "2", label: "Details" },
              { step: "3", label: "Queue" },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white/10 px-2.5 py-2 text-center backdrop-blur-sm"
              >
                <p className="text-[10px] font-bold text-white/55">{item.step}</p>
                <p className="text-xs font-semibold text-white">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="ai-modal-body relative min-h-0 flex-1 overflow-y-auto">
          {uploading ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/85 px-6 backdrop-blur-sm dark:bg-slate-950/85">
              <div className="w-full max-w-xs rounded-[1.4rem] border border-(--ai-line) bg-white p-5 text-center shadow-[0_18px_40px_-24px_rgba(1,35,96,0.45)] dark:border-white/10 dark:bg-slate-900">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#012360] text-white">
                  <Loader2 className="size-5 animate-spin" />
                </span>
                <p className="mt-3 font-display text-base font-bold text-(--ai-ink) dark:text-white">
                  Please wait…
                </p>
                <p className="mt-1 text-xs leading-relaxed text-(--ai-muted)">
                  {uploadName
                    ? `Uploading “${uploadName}” securely.`
                    : "Uploading your document securely."}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-(--ai-soft)">
                  <div
                    className="h-full rounded-full bg-[#012360] transition-[width] duration-300"
                    style={{
                      width: `${Math.max(8, Math.min(100, uploadProgress || 12))}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-[11px] font-semibold tabular-nums text-(--ai-muted)">
                  {Math.round(uploadProgress || 0)}%
                </p>
              </div>
            </div>
          ) : null}

          <section className="space-y-2">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--ai-muted)">
                  Step 1 · Source
                </p>
                <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Course document
                </h3>
              </div>
              <span className="rounded-full bg-(--ai-soft) px-2 py-1 text-[10px] font-bold text-(--ai-muted)">
                PDF · DOCX · TXT
              </span>
            </div>

            <div
              className={cn(
                "ai-upload-zone",
                form.fileUrl &&
                  "border-solid border-emerald-200 bg-emerald-50/40 dark:border-emerald-400/30 dark:bg-emerald-500/10",
              )}
            >
              {form.fileUrl ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <FileText className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-(--ai-ink) dark:text-white">
                        {fileKindLabel(form.mimeType)} ready
                      </p>
                      <p className="truncate text-[11px] text-(--ai-muted)">
                        {form.title.trim() || "Untitled"} · tap Done to process
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 shrink-0 rounded-full border-(--ai-ink)/15 px-3 text-xs"
                    onClick={async () => {
                      const previousUrl = form.fileUrl;
                      setForm((current) => ({
                        ...current,
                        fileUrl: "",
                        mimeType: "",
                      }));
                      if (previousUrl) {
                        try {
                          await deleteFile({ file: previousUrl });
                        } catch (error) {
                          console.warn("UploadThing replace cleanup failed", error);
                        }
                      }
                    }}
                  >
                    Replace
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-(--ai-ink) text-white shadow-[0_12px_24px_-14px_rgba(1,35,96,0.7)]">
                    <FileUp className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-(--ai-ink) dark:text-white">
                      Choose a course file
                    </p>
                    <p className="mt-0.5 text-xs text-(--ai-muted)">
                      Up to 64MB · notes, lectures, past questions
                    </p>
                  </div>
                  <div className="flex w-full flex-col items-center [&_label]:relative! [&_label]:flex! [&_label]:w-full! [&_label]:max-w-xs! [&_label]:justify-center!">
                    <UploadButton
                      endpoint="pdfUploader"
                      content={{
                        button: "Choose File",
                        allowedContent: "PDF, DOCX, TXT · 64MB",
                      }}
                      appearance={{
                        container: "w-full flex flex-col items-center gap-1.5",
                        button:
                          "relative! inline-flex! visible! opacity-100! w-full! max-w-xs! h-11! items-center! justify-center! rounded-full! bg-[#012360]! text-white! text-sm! font-bold! ut-ready:!bg-[#012360] ut-ready:!text-white ut-uploading:!bg-[#0D357D] after:bg-[#012360]!",
                        allowedContent: "visible! text-xs! text-[#5c6b82]!",
                      }}
                      onUploadBegin={({ file }) => {
                        setUploading(true);
                        setUploadProgress(8);
                        setUploadName(file);
                      }}
                      onUploadProgress={({ progress }) => {
                        setUploadProgress(progress);
                      }}
                      onClientUploadComplete={(files) => {
                        const uploaded = files?.[0];
                        const url = uploaded?.ufsUrl;
                        setUploading(false);
                        setUploadProgress(100);
                        setUploadName(null);
                        if (!url) return;
                        const guessed = titleFromFileName(uploaded?.name);
                        const mimeType = mimeFromUpload(uploaded);
                        setForm((current) => ({
                          ...current,
                          fileUrl: url,
                          mimeType,
                          title: current.title.trim()
                            ? current.title
                            : guessed || current.title,
                        }));
                        toast.success("Document attached — tap Done to queue");
                      }}
                      onUploadError={(error) => {
                        setUploading(false);
                        setUploadProgress(0);
                        setUploadName(null);
                        toast.error(error.message);
                      }}
                      headers={async () => {
                        const current = await authClient.getSession();
                        return {
                          Authorization: `Bearer ${current.data?.session.token}`,
                        };
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--ai-muted)">
                Step 2 · Details
              </p>
              <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                Label the material
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2 space-y-1.5">
                <span className="px-1 text-[11px] font-semibold text-(--ai-muted)">
                  Title
                </span>
                <Input
                  className="ai-modal-field"
                  placeholder="e.g. Introduction to Physiotherapy"
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                />
              </label>
              <label className="space-y-1.5">
                <span className="px-1 text-[11px] font-semibold text-(--ai-muted)">
                  Subject
                </span>
                <Input
                  className="ai-modal-field"
                  placeholder="e.g. Biology"
                  value={form.subject}
                  onChange={(event) =>
                    setForm({ ...form, subject: event.target.value })
                  }
                />
              </label>
              <label className="space-y-1.5">
                <span className="px-1 text-[11px] font-semibold text-(--ai-muted)">
                  Level
                </span>
                <Select
                  value={form.academicLevel}
                  onValueChange={(academicLevel) =>
                    setForm({ ...form, academicLevel })
                  }
                >
                  <SelectTrigger className="ai-modal-field">
                    <SelectValue placeholder="Level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levelOptions.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="sm:col-span-2 space-y-1.5">
                <span className="px-1 text-[11px] font-semibold text-(--ai-muted)">
                  Short description
                  <span className="font-normal text-(--ai-muted)/80">
                    {" "}
                    (optional)
                  </span>
                </span>
                <Input
                  className="ai-modal-field"
                  placeholder="What should reviewers know?"
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </label>
              <label className="sm:col-span-2 space-y-1.5">
                <span className="px-1 text-[11px] font-semibold text-(--ai-muted)">
                  Or paste notes instead
                </span>
                <Textarea
                  className="ai-modal-field min-h-24"
                  placeholder="Paste lecture notes or excerpts if you are not uploading a file"
                  value={form.sourceText}
                  onChange={(event) =>
                    setForm({ ...form, sourceText: event.target.value })
                  }
                />
              </label>
            </div>
          </section>
        </div>

        <div className="shrink-0 border-t border-(--ai-line) bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950">
          {missingHint ? (
            <p className="mb-2 text-center text-[11px] font-medium text-(--ai-muted)">
              {missingHint}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 rounded-full border-(--ai-ink)/15 text-sm font-semibold"
              disabled={createPending || uploading}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              className={cn(
                "h-11 flex-[1.4] rounded-full text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(1,35,96,0.75)]",
                "bg-[#012360] hover:bg-[#0d357d]",
                "disabled:bg-[#012360]/55 disabled:text-white/90 disabled:opacity-100",
              )}
              disabled={!canQueue}
              onClick={onSubmit}
            >
              {createPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {createPending ? "Queuing…" : "Done"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function LapsAiStudy() {
  const client = useQueryClient();
  const materials = useQuery({
    queryKey: ["ai-study", "admin"],
    queryFn: () => listAiStudy(),
    refetchInterval: 5000,
  });
  const queue = useQuery({
    queryKey: ["ai-study", "queue"],
    queryFn: getAiStudyQueue,
    refetchInterval: 5000,
  });

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AiStudyMaterial | null>(
    null,
  );
  const [topicDraft, setTopicDraft] = useState("");
  const [showJson, setShowJson] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const rows = materials.data ?? [];
  const totals = queue.data?.totals;

  const counts = useMemo(() => {
    const published = rows.filter((row) => isPublished(row.status)).length;
    const review = rows.filter((row) => row.status === "awaiting_review").length;
    const processing = rows.filter((row) => isProcessing(row.status)).length;
    const failed = rows.filter((row) => row.status === "failed").length;
    return {
      all: rows.length,
      published: totals?.published ?? published,
      review: totals?.awaiting_review ?? review,
      processing: totals?.processing ?? processing,
      failed: totals?.failed ?? failed,
    };
  }, [rows, totals]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (filter === "all") return true;
      if (filter === "published") return isPublished(row.status);
      if (filter === "review") return row.status === "awaiting_review";
      if (filter === "processing") return isProcessing(row.status);
      if (filter === "failed") return row.status === "failed";
      return true;
    });
  }, [rows, filter]);

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((row) => row._id === selectedId)) {
      setSelectedId(filtered[0]._id);
    }
  }, [filtered, selectedId]);

  const selected =
    filtered.find((row) => row._id === selectedId) ??
    rows.find((row) => row._id === selectedId) ??
    null;

  useEffect(() => {
    if (selected) {
      setTopicDraft(JSON.stringify(selected.topics, null, 2));
      setShowJson(false);
    }
  }, [selected?._id]);

  const pages = useQuery({
    queryKey: ["ai-study", "pages", selected?._id],
    queryFn: () => getAiStudyPages(selected!._id),
    enabled: Boolean(selected?._id),
  });

  const lessons = useQuery({
    queryKey: ["ai-study", "lessons", selected?._id],
    queryFn: () => listAiTopicLessons(selected!._id),
    enabled: Boolean(selected?._id),
    refetchInterval: 5000,
  });

  const lessonByTopic = useMemo(() => {
    const map = new Map<string, string>();
    for (const lesson of lessons.data ?? []) {
      map.set(lesson.topicId, lesson.status);
    }
    return map;
  }, [lessons.data]);

  const typeBreakdown = useMemo(() => {
    let pdfs = 0;
    let notes = 0;
    for (const row of rows) {
      const mime = (row.mimeType || "").toLowerCase();
      if (
        row.fileUrl ||
        mime.includes("pdf") ||
        mime.includes("word") ||
        mime.includes("msword") ||
        mime.includes("officedocument")
      ) {
        pdfs += 1;
      } else notes += 1;
    }
    return { pdfs, notes, published: counts.published };
  }, [rows, counts.published]);

  const publishPercent = counts.all > 0 ? (counts.published / counts.all) * 100 : 0;
  const reviewPercent = counts.all > 0 ? (counts.review / counts.all) * 100 : 0;
  const clearedPercent =
    counts.all > 0
      ? ((counts.all - counts.review - counts.processing - counts.failed) /
          counts.all) *
        100
      : 0;

  const levelOptions = useMemo(() => {
    const fromData = [
      ...new Set(
        rows
          .map((row) => row.academicLevel?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ];
    return fromData.length > 0 ? fromData : [...ACADEMIC_LEVELS];
  }, [rows]);

  const awaitingItem =
    rows.find((row) => row.status === "awaiting_review") ?? null;
  const pipelineItem =
    rows.find((row) => isProcessing(row.status)) ??
    rows.find((row) => row.status === "failed") ??
    null;

  const filters: { id: StatusFilter; short: string; count: number }[] = [
    { id: "all", short: "All", count: counts.all },
    { id: "review", short: "Rev", count: counts.review },
    { id: "published", short: "Pub", count: counts.published },
    { id: "processing", short: "Run", count: counts.processing },
    { id: "failed", short: "Fail", count: counts.failed },
  ];

  const refresh = () => client.invalidateQueries({ queryKey: ["ai-study"] });

  const create = useMutation({
    mutationFn: () =>
      createAiStudy({
        ...form,
        mimeType: form.fileUrl
          ? form.mimeType || "application/pdf"
          : "text/plain",
      }),
    onSuccess: (created) => {
      toast.success("Material queued for processing");
      setForm(emptyForm());
      setUploadOpen(false);
      refresh();
      if (created?._id) setSelectedId(created._id);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const publish = useMutation({
    mutationFn: (id: string) => publishAiStudy(id),
    onSuccess: () => {
      toast.success("Published for students");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const unpublish = useMutation({
    mutationFn: (id: string) => unpublishAiStudy(id),
    onSuccess: () => {
      toast.success("Moved back to review");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const reprocess = useMutation({
    mutationFn: (id: string) => reprocessAiStudy(id),
    onSuccess: () => {
      toast.success("Reprocessing queued");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteAiStudy(id),
    onSuccess: (_data, id) => {
      toast.success("Material deleted");
      setDeleteTarget(null);
      if (selectedId === id) setSelectedId(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const saveTopics = useMutation({
    mutationFn: (material: AiStudyMaterial) => {
      let topics = material.topics;
      if (topicDraft.trim()) {
        try {
          const parsed = JSON.parse(topicDraft) as AiStudyMaterial["topics"];
          if (!Array.isArray(parsed)) throw new Error("Topics must be an array");
          topics = parsed;
        } catch {
          throw new Error("Topic JSON is invalid");
        }
      }
      return updateAiStudy(material._id, { topics });
    },
    onSuccess: () => {
      toast.success("Topics saved");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const recentJobs = queue.data?.recentJobs ?? [];
  const pipelineSteps = [
    {
      title: "Upload",
      copy: "PDF, DOCX, or notes enter the queue.",
      icon: Upload,
    },
    {
      title: "Extract & outline",
      copy: "Pages, topics, and page references are identified.",
      icon: ScanSearch,
    },
    {
      title: "Enrich lessons",
      copy: "Each topic gets a full lesson in the background — independently stored.",
      icon: Bike,
    },
    {
      title: "Review",
      copy: "Open any topic lesson, check pages, then approve accuracy.",
      icon: ClipboardList,
    },
    {
      title: "Publish",
      copy: "Only AI-entitled students can study the pack.",
      icon: BookOpenCheck,
    },
  ] as const;

  const accessChecks = [
    "Verified dues auto-unlock AI Study for that student's level",
    "New packs stay hidden until you publish",
    "Legacy ready packs remain visible to entitled members",
    "Reprocess anytime the source PDF changes",
  ];

  return (
    <DashPage className="ai-study-shell min-w-0">
      <AiStudyStyles />

      <header className="ai-rise flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="ai-title text-[1.65rem] leading-none sm:text-[1.85rem]">
            AI Study
          </h1>
          <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-(--ai-muted) sm:text-sm">
            Upload academic PDFs, DOCX, or notes. New materials wait for review
            before students see them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <div className="ai-pill-rail max-w-full overflow-x-auto">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ai-date-pill"
                data-active={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                <span>{item.short}</span>
                <strong>{item.count}</strong>
              </button>
            ))}
          </div>
          <UploadDialog
            open={uploadOpen}
            onOpenChange={setUploadOpen}
            form={form}
            setForm={setForm}
            levelOptions={levelOptions}
            createPending={create.isPending}
            onSubmit={() => create.mutate()}
          />
        </div>
      </header>

      <div className="ai-workspace">
        {/* Left rail — flex stack */}
        <aside className="ai-rail ai-rise ai-rise-d1">
          <article className="ai-hl-card p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Awaiting review
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-(--ai-muted)">
                  {awaitingItem?.title || "Nothing pending"}
                </p>
              </div>
              <span className="rounded-full bg-(--ai-gold-chip-bg) px-1.5 py-0.5 text-[10px] font-bold text-(--ai-gold-chip-ink)">
                {counts.review > 0 ? `+${counts.review}` : "0"}
              </span>
            </div>
            <div className="ai-progress-track mt-3">
              <div
                className="ai-progress-fill-gold"
                style={{ width: `${Math.min(100, reviewPercent || 0)}%` }}
              />
            </div>
          </article>

          <article className="ai-hl-card p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-(--ai-soft) text-(--ai-ink)">
                <Bike className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  In pipeline
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-(--ai-muted)">
                  {pipelineItem?.title || "No active jobs"}
                </p>
                <p className="mt-2 text-[10px] font-bold text-(--ai-ink)">
                  {counts.processing + counts.failed} jobs
                </p>
              </div>
            </div>
          </article>

          <article className="ai-hl-card ai-rail-grow flex flex-col p-2.5">
            <p className="mb-1.5 px-1 text-[9px] font-bold uppercase tracking-[0.14em] text-(--ai-muted)">
              Materials
            </p>
            <div className="ai-materials-list space-y-0.5">
              {filtered.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  data-active={selected?._id === item._id}
                  className="ai-list-row flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left"
                  onClick={() => setSelectedId(item._id)}
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--ai-soft) text-(--ai-ink)">
                    <FileText className="size-3.5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-[11px] font-bold text-(--ai-ink) dark:text-slate-100">
                      {item.title}
                    </span>
                    <span className="block text-[9px] capitalize text-(--ai-muted)">
                      {statusLabel(item.status)}
                    </span>
                  </span>
                </button>
              ))}
              {filtered.length === 0 ? (
                <div className="flex h-full min-h-28 flex-col items-center justify-center gap-2 px-2 py-4 text-center">
                  <p className="text-[11px] font-semibold text-(--ai-ink) dark:text-slate-100">
                    No materials here
                  </p>
                  <p className="text-[10px] leading-snug text-(--ai-muted)">
                    Uploads land in this list for review and publish.
                  </p>
                  <Button
                    size="sm"
                    className="ai-cta mt-1 h-8 px-3 text-[11px]"
                    onClick={() => setUploadOpen(true)}
                  >
                    <Plus className="size-3.5" />
                    Upload
                  </Button>
                </div>
              ) : null}
            </div>
          </article>
        </aside>

        {/* Center — bento */}
        <section className="ai-bento ai-rise ai-rise-d2 min-w-0">
          <article className="ai-hl-card ai-pulse-card ai-bento-pulse p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold opacity-75">Review pulse</p>
                <p className="font-display mt-2 text-[2.2rem] leading-none font-bold tabular-nums">
                  {Math.round(reviewPercent)}%
                </p>
                <p className="mt-1.5 text-xs opacity-70">
                  {counts.review} awaiting approval
                </p>
              </div>
              <span className="ai-chip">
                Queue <ChevronDown className="size-3" />
              </span>
            </div>
            <svg viewBox="0 0 280 70" className="mt-3 h-14 w-full" aria-hidden>
              <path
                className="ai-ecg"
                d="M0 42 H30 L42 42 L55 12 L72 60 L88 42 H130 L145 42 L160 20 L178 55 L195 42 H280"
                fill="none"
                stroke="#012360"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="160" cy="20" r="3.5" fill="#e8a317" />
            </svg>
          </article>

          <article className="ai-hl-card ai-bento-activity flex flex-col p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Upload activity
                </h2>
                <p className="text-[11px] text-(--ai-muted)">Last 7 days</p>
              </div>
              <span className="ai-chip">
                Week <ChevronDown className="size-3" />
              </span>
            </div>
            <WeekActivityBars rows={rows} />

            {selected ? (
              <div className="mt-4 rounded-2xl border border-(--ai-line) bg-(--ai-soft) p-3 dark:border-white/10 dark:bg-white/5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                      {selected.title}
                    </p>
                    <p className="mt-0.5 text-[11px] capitalize text-(--ai-muted)">
                      {statusLabel(selected.status)}
                      {selected.processingStep
                        ? ` · ${selected.processingStep.replaceAll("_", " ")}`
                        : ""}
                      {selected.subject ? ` · ${selected.subject}` : ""}
                      {" · "}
                      {selected.topics.length} topics
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selected.status === "awaiting_review" ||
                      selected.status === "ready") && (
                      <Button
                        size="sm"
                        className="ai-cta h-8 px-3 text-xs"
                        onClick={() => publish.mutate(selected._id)}
                        disabled={publish.isPending}
                      >
                        Publish
                      </Button>
                    )}
                    {isPublished(selected.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-full border-(--ai-ink)/15 px-3 text-xs"
                        onClick={() => unpublish.mutate(selected._id)}
                        disabled={unpublish.isPending}
                      >
                        Unpublish
                      </Button>
                    )}
                    <Button
                      size="sm"
                      className="h-8 rounded-full bg-(--ai-gold) px-3 text-xs font-bold text-[#012360] hover:bg-(--ai-gold-deep)"
                      onClick={() => reprocess.mutate(selected._id)}
                      disabled={reprocess.isPending || remove.isPending}
                    >
                      <RefreshCw className="size-3.5" />
                      Reprocess
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-full border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 hover:text-rose-800 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-200"
                      onClick={() => setDeleteTarget(selected)}
                      disabled={remove.isPending}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
                {selected.error ? (
                  <p className="mt-2 text-[11px] text-rose-600 dark:text-rose-300">
                    {selected.error}
                  </p>
                ) : null}
              </div>
            ) : null}
          </article>

          <article className="ai-hl-card ai-bento-mix p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                Source mix
              </h2>
              <span className="ai-chip">Live</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Files", value: typeBreakdown.pdfs, className: "ai-tile-navy" },
                { label: "Notes", value: typeBreakdown.notes, className: "ai-tile-blush" },
                {
                  label: "Published",
                  value: typeBreakdown.published,
                  className: "ai-tile-gold",
                },
              ].map((tile) => (
                <div
                  key={tile.label}
                  className={cn("rounded-2xl px-2.5 py-3 text-center", tile.className)}
                >
                  <p className="text-[10px] font-bold opacity-70">{tile.label}</p>
                  <p className="font-display mt-1 text-xl font-bold tabular-nums">
                    {tile.value}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>

        {/* Right rail — progress + goals */}
        <aside className="ai-side ai-rise ai-rise-d3">
          <article className="ai-hl-card p-4">
            <div className="mb-1 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                Progress
              </h2>
              <span className="ai-chip">Library</span>
            </div>
            <DualRing outer={publishPercent} inner={Math.max(0, clearedPercent)} />
            <div className="mt-2 flex justify-center gap-3 text-[10px] font-bold text-(--ai-muted)">
              <span className="inline-flex items-center gap-1">
                <i className="size-1.5 rounded-full bg-(--ai-ink)" />
                Pub {counts.published}
              </span>
              <span className="inline-flex items-center gap-1">
                <i className="size-1.5 rounded-full bg-(--ai-gold)" />
                Clear {Math.max(0, counts.all - counts.review)}
              </span>
            </div>
          </article>

          <article className="ai-hl-card ai-side-grow p-4">
            <h2 className="font-display mb-3 text-sm font-bold text-(--ai-ink) dark:text-white">
              Pipeline
            </h2>
            <div className="flex flex-1 flex-col justify-center space-y-2.5">
              {[
                {
                  label: "Published",
                  value: counts.published,
                  pct: publishPercent,
                  fill: "ai-progress-fill",
                  dot: "bg-(--ai-ink)",
                },
                {
                  label: "Review",
                  value: counts.review,
                  pct: reviewPercent,
                  fill: "ai-progress-fill-gold",
                  dot: "bg-(--ai-gold)",
                },
                {
                  label: "Processing",
                  value: counts.processing,
                  pct: counts.all ? (counts.processing / counts.all) * 100 : 0,
                  fill: "ai-progress-fill",
                  dot: "bg-(--ai-secondary)",
                },
                {
                  label: "Failed",
                  value: counts.failed,
                  pct: counts.all ? (counts.failed / counts.all) * 100 : 0,
                  fill: "ai-progress-fill-blush",
                  dot: "bg-[#c9a3b0]",
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-2.5">
                  <i className={cn("size-2 rounded-full", row.dot)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-(--ai-muted)">
                        {row.label}
                      </span>
                      <span className="font-bold tabular-nums text-(--ai-ink) dark:text-white">
                        {row.value}
                      </span>
                    </div>
                    <div className="ai-progress-track mt-1">
                      <div
                        className={row.fill}
                        style={{ width: `${Math.min(100, row.pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </aside>
      </div>

      {/* Lower deck — always on; fills leftover space with useful ops content */}
      <div className="grid gap-3 lg:grid-cols-12">
        <article className="ai-hl-card ai-rise p-4 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                How publishing works
              </h3>
              <p className="text-[11px] text-(--ai-muted)">
                End-to-end path for every upload
              </p>
            </div>
            <span className="flex size-8 items-center justify-center rounded-xl bg-(--ai-soft) text-(--ai-ink)">
              <ShieldCheck className="size-4" strokeWidth={1.75} />
            </span>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {pipelineSteps.map((step, index) => (
              <li
                key={step.title}
                className="flex items-start gap-2.5 rounded-2xl bg-(--ai-soft) px-3 py-2.5 dark:bg-white/5"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-(--ai-ink) shadow-sm dark:bg-white/10">
                  <step.icon className="size-3.5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-(--ai-ink) dark:text-white">
                    {index + 1}. {step.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-(--ai-muted)">
                    {step.copy}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="ai-hl-card ai-rise p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                Processing log
              </h3>
              <p className="text-[11px] text-(--ai-muted)">
                Latest queue jobs from the worker
              </p>
            </div>
            <span className="ai-chip">{recentJobs.length} recent</span>
          </div>
          <div className="max-h-56 space-y-1.5 overflow-y-auto">
            {recentJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-(--ai-line) px-4 py-8 text-center dark:border-white/10">
                <p className="text-sm font-bold text-(--ai-ink) dark:text-white">
                  No jobs yet
                </p>
                <p className="mt-1 text-xs text-(--ai-muted)">
                  Upload a PDF or notes to see extract → analyse runs here.
                </p>
                <Button
                  className="ai-cta mt-4 h-9 px-4 text-xs"
                  onClick={() => setUploadOpen(true)}
                >
                  <Plus className="size-3.5" />
                  Upload first material
                </Button>
              </div>
            ) : (
              recentJobs.slice(0, 8).map((job) => {
                const material =
                  job.material && typeof job.material === "object"
                    ? job.material
                    : null;
                const title = material?.title || "Material";
                return (
                  <button
                    key={job._id}
                    type="button"
                    className="flex w-full items-start justify-between gap-3 rounded-2xl bg-(--ai-soft) px-3 py-2.5 text-left transition hover:brightness-95 dark:hover:bg-white/10 dark:hover:brightness-100"
                    onClick={() => {
                      if (material?._id) setSelectedId(material._id);
                    }}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-(--ai-ink) dark:text-white">
                        {title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-(--ai-muted)">
                        {formatWhen(job.createdAt)} · attempt {job.attempts}
                      </p>
                      {job.lastError ? (
                        <p className="mt-1 line-clamp-1 text-[10px] text-rose-600 dark:text-rose-300">
                          {job.lastError}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize",
                        job.status === "done" &&
                          "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
                        job.status === "failed" &&
                          "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
                        job.status === "running" &&
                          "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
                        job.status === "pending" &&
                          "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
                      )}
                    >
                      {job.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </article>

        <article className="ai-hl-card ai-rise p-4 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                Access rules
              </h3>
              <p className="text-[11px] text-(--ai-muted)">
                Before students can study
              </p>
            </div>
            <CheckCircle2 className="size-4 text-(--ai-gold)" />
          </div>
          <ul className="space-y-2">
            {accessChecks.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded-2xl bg-(--ai-soft) px-3 py-2.5 dark:bg-white/5"
              >
                <i className="mt-1 size-1.5 shrink-0 rounded-full bg-(--ai-ink)" />
                <span className="text-[11px] leading-snug text-(--ai-muted)">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {selected ? (
        <div className="grid gap-3 lg:grid-cols-5">
          <article className="ai-hl-card ai-rise space-y-2.5 p-4 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Topic review
                </h3>
                <p className="text-[11px] text-(--ai-muted)">
                  Click a topic to open its learning interface, or a page ref to
                  read the source.{" "}
                  {lessons.data?.length
                    ? `${lessons.data.filter((row) => row.status === "ready").length}/${lessons.data.length} lessons ready`
                    : selected.topics.length
                      ? "Lesson enrichment pending"
                      : "Waiting for outline"}
                </p>
              </div>
              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full border-(--ai-ink)/15 text-xs"
                  onClick={() => setShowJson((value) => !value)}
                >
                  {showJson ? "Back to overview" : "Edit topic outline"}
                </Button>
                <Button
                  size="sm"
                  className="ai-cta h-8 px-3 text-xs"
                  onClick={() => saveTopics.mutate(selected)}
                  disabled={saveTopics.isPending || !showJson}
                >
                  Save outline
                </Button>
              </div>
            </div>
            {showJson ? (
              <div className="space-y-2">
                <p className="text-[11px] text-(--ai-muted)">
                  Adjust titles, summaries, page references, and key points before
                  publishing. Keep the structure intact so lessons stay linked.
                </p>
                <Textarea
                  className="min-h-48 rounded-2xl border-(--ai-line) font-mono text-xs"
                  value={topicDraft}
                  onChange={(event) => setTopicDraft(event.target.value)}
                />
              </div>
            ) : (
              <div className="max-h-64 space-y-1.5 overflow-y-auto">
                {(selected.topics ?? []).map((topic, index) => {
                  const status = topic.id
                    ? lessonByTopic.get(topic.id)
                    : undefined;
                  const canOpen = Boolean(topic.id);
                  return (
                    <div
                      key={topic.id || `${topic.title}-${index}`}
                      className="rounded-2xl bg-(--ai-soft) px-3 py-2.5 dark:bg-white/5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        {canOpen ? (
                          <Link
                            to={`/laps-ai-study/${selected._id}/topics/${topic.id}`}
                            className="text-xs font-bold text-(--ai-ink) hover:underline dark:text-white"
                          >
                            {topic.title}
                          </Link>
                        ) : (
                          <p className="text-xs font-bold text-(--ai-ink) dark:text-white">
                            {topic.title}
                          </p>
                        )}
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                            status === "ready" &&
                              "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
                            status === "failed" &&
                              "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
                            status === "generating" &&
                              "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
                            (!status || status === "pending") &&
                              "bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
                          )}
                        >
                          {lessonBadge(status)}
                        </span>
                      </div>
                      {topic.summary ? (
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-(--ai-muted)">
                          {topic.summary}
                        </p>
                      ) : null}
                      {topic.sourcePages?.length ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {topic.sourcePages.map((pageNumber) => (
                            <Link
                              key={`${topic.id || topic.title}-p-${pageNumber}`}
                              to={`/laps-ai-study/${selected._id}/pages?topic=${encodeURIComponent(topic.id || "")}&page=${pageNumber}`}
                              className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-(--ai-ink) shadow-sm hover:bg-(--ai-gold)/30 dark:bg-white/10 dark:text-white"
                            >
                              p.{pageNumber}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                      {canOpen ? (
                        <Link
                          to={`/laps-ai-study/${selected._id}/topics/${topic.id}`}
                          className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-(--ai-ink) hover:underline dark:text-white/80"
                        >
                          Open topic lesson
                          <ChevronRight className="size-3" />
                        </Link>
                      ) : null}
                    </div>
                  );
                })}
                {(selected.topics?.length ?? 0) === 0 ? (
                  <p className="py-6 text-center text-xs text-(--ai-muted)">
                    Topics appear after analysis.
                  </p>
                ) : null}
              </div>
            )}
          </article>

          <article className="ai-hl-card ai-rise space-y-2.5 p-4 lg:col-span-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-(--ai-ink) dark:text-white">
                  Extracted pages
                </h3>
                <p className="text-[11px] text-(--ai-muted)">
                  {selected.extraction?.pageCount
                    ? `${selected.extraction.pageCount} pages`
                    : "Latest run"}
                </p>
              </div>
              {(pages.data?.length ?? 0) > 0 ? (
                <Link
                  to={`/laps-ai-study/${selected._id}/pages`}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-(--ai-ink) dark:text-white"
                >
                  Open reader
                  <ChevronRight className="size-3" />
                </Link>
              ) : null}
            </div>
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {(pages.data ?? []).map((page) => (
                <Link
                  key={page._id}
                  to={`/laps-ai-study/${selected._id}/pages?page=${page.pageNumber}`}
                  className="block rounded-2xl border border-(--ai-line) p-2.5 text-[11px] transition hover:border-(--ai-ink)/30 hover:bg-(--ai-soft) dark:border-white/10"
                >
                  <p className="font-bold text-(--ai-ink) dark:text-slate-100">
                    Page {page.pageNumber}
                  </p>
                  <p className="mt-1 line-clamp-3 text-(--ai-muted)">
                    {page.text || page.headings?.join(" · ") || "—"}
                  </p>
                </Link>
              ))}
              {(pages.data?.length ?? 0) === 0 ? (
                <p className="py-6 text-center text-xs text-(--ai-muted)">
                  No page snapshots yet.
                </p>
              ) : null}
            </div>
          </article>
        </div>
      ) : null}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this material?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `“${deleteTarget.title}” will be permanently removed, including its topic lessons, student progress, processing jobs, and the uploaded PDF.`
                : "This material will be permanently removed."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
              disabled={!deleteTarget || remove.isPending}
              onClick={() => {
                if (deleteTarget) remove.mutate(deleteTarget._id);
              }}
            >
              <Trash2 className="size-3.5" />
              {remove.isPending ? "Deleting…" : "Yes, delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashPage>
  );
}
