import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  formatOrdinalDate,
  formatWhen,
  money,
} from "@/components/laps/format";
import type { DuesSubmission } from "@/types";
import { cn } from "@/lib/utils";
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  Hash,
  Tags,
  XCircle,
  Zap,
} from "lucide-react";
import { statusTone } from "./dues-status";
import { MetaRow } from "./MetaRow";
import { ReceiptViewer } from "./ReceiptViewer";
import type { ViewMode } from "./dues-types";

export function DuesCard({
  item,
  note,
  onNote,
  onVerify,
  onReject,
  busy,
  index,
  view,
}: {
  item: DuesSubmission;
  note: string;
  onNote: (value: string) => void;
  onVerify: () => void;
  onReject: () => void;
  busy: boolean;
  index: number;
  view: ViewMode;
}) {
  const [receiptOpen, setReceiptOpen] = useState(false);
  const tone = statusTone(item.status);
  const StatusIcon = tone.Icon;
  const name = item.student?.name || "Student";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
  const pending = item.status === "pending";
  const receiptTitle = `${name} · transfer proof`;

  const viewer = (
    <ReceiptViewer
      open={receiptOpen}
      onOpenChange={setReceiptOpen}
      url={item.receiptUrl}
      title={receiptTitle}
    />
  );

  if (view === "list") {
    return (
      <>
        <div
          className="dues-view-item group flex w-full min-w-0 flex-col gap-3 rounded-[20px] border border-black/6 bg-background/90 p-3.5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-28px_rgba(15,23,42,0.45)] dark:border-white/10 sm:flex-row sm:items-center"
          style={{ animationDelay: `${index * 45}ms` }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar className="size-10 shrink-0">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">{name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {item.student?.email || "No email"} ·{" "}
                {money(item.amount, item.currency)}
              </p>
            </div>
          </div>
          <Badge variant="outline" className={cn("rounded-full", tone.badge)}>
            <StatusIcon className="mr-1 size-3" />
            {tone.label}
          </Badge>
          <button
            type="button"
            onClick={() => setReceiptOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            Receipt <Eye className="size-3" />
          </button>
          {pending ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                className="rounded-full"
                disabled={busy}
                onClick={onVerify}
              >
                Verify
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                disabled={busy}
                onClick={onReject}
              >
                Reject
              </Button>
            </div>
          ) : null}
        </div>
        {viewer}
      </>
    );
  }

  if (view === "compact") {
    return (
      <>
        <div
          className="dues-view-item w-full min-w-0 rounded-[22px] border border-black/6 bg-background/90 p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(15,23,42,0.4)] dark:border-white/10"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="mb-3 flex items-start gap-3">
            <Avatar className="size-11 shrink-0">
              <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-semibold">{name}</p>
                <Badge
                  variant="outline"
                  className={cn("rounded-full", tone.badge)}
                >
                  <StatusIcon className="mr-1 size-3" />
                  {tone.label}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {item.student?.matricNumber || item.student?.email || "Member"}
              </p>
            </div>
          </div>
          <div className="mb-3 grid grid-cols-3 gap-2 border-y border-black/5 py-3 dark:border-white/10">
            <div>
              <p className="text-[10px] text-muted-foreground">Amount</p>
              <p className="text-sm font-semibold tabular-nums">
                {money(item.amount, item.currency)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">Session</p>
              <p className="truncate text-sm font-semibold">
                {item.academicSession || "—"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground">Submitted</p>
              <p className="truncate text-sm font-semibold">
                {formatOrdinalDate(item.createdAt)}
              </p>
            </div>
          </div>
          {pending ? (
            <div className="space-y-2">
              <Input
                placeholder="Note (required to reject)"
                value={note}
                onChange={(e) => onNote(e.target.value)}
                className="h-10 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <Button
                  className="rounded-full"
                  disabled={busy}
                  onClick={onVerify}
                >
                  Verify
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full"
                  disabled={busy}
                  onClick={onReject}
                >
                  Reject
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
              >
                <Eye className="size-3.5" /> View receipt
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReceiptOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
            >
              <FileText className="size-3.5" /> Open receipt
            </button>
          )}
        </div>
        {viewer}
      </>
    );
  }

  return (
    <>
      <article
        className="dues-view-item w-full min-w-0 overflow-hidden rounded-[22px] border border-black/[0.07] bg-[#f7f7f8] shadow-[0_18px_40px_-32px_rgba(15,23,42,0.35)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_28px_50px_-30px_rgba(15,23,42,0.45)] dark:border-white/10 dark:bg-card/90 sm:rounded-[28px]"
        style={{ animationDelay: `${index * 55}ms` }}
      >
        <div className="space-y-0 divide-y divide-black/6 dark:divide-white/10">
          <div className="flex items-start gap-3 p-4 sm:gap-3.5 sm:p-5">
            <Avatar className="size-11 shrink-0 ring-2 ring-white dark:ring-white/10 sm:size-12">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-[15px] font-semibold tracking-tight sm:text-base">
                  {name}
                </h3>
                <Badge
                  variant="outline"
                  className={cn("rounded-full gap-1", tone.badge)}
                >
                  <StatusIcon className="size-3" />
                  {tone.label}
                </Badge>
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground sm:text-sm">
                {item.student?.matricNumber
                  ? `Matric ${item.student.matricNumber}`
                  : item.student?.email || "Association member"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 px-4 py-3 sm:gap-2 sm:px-5 sm:py-4">
            <div>
              <p className="text-[10px] text-muted-foreground sm:text-[11px]">
                Amount
              </p>
              <p className="mt-0.5 text-base font-semibold tabular-nums tracking-tight sm:mt-1 sm:text-xl">
                {money(item.amount, item.currency)}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground sm:text-[11px]">
                Member dues
              </p>
              <p className="mt-0.5 text-base font-semibold capitalize tracking-tight sm:mt-1 sm:text-xl">
                {item.student?.duesStatus || "unpaid"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground sm:text-[11px]">
                Session
              </p>
              <p className="mt-0.5 truncate text-base font-semibold tracking-tight sm:mt-1 sm:text-xl">
                {item.academicSession || "—"}
              </p>
            </div>
          </div>

          <div className="space-y-0 px-4 py-1 sm:px-5 sm:py-1.5">
            <MetaRow icon={CalendarDays} label="Submitted">
              {formatOrdinalDate(item.createdAt)}
            </MetaRow>
            <MetaRow icon={Zap} label="Last update">
              {formatWhen(item.updatedAt || item.createdAt)}
            </MetaRow>
            <MetaRow icon={Banknote} label="Bank">
              {item.bankName || "—"}
            </MetaRow>
            <MetaRow icon={Hash} label="Reference">
              <span className="break-all">
                {item.reference || "No reference"}
              </span>
            </MetaRow>
            <div className="hidden sm:block">
              <MetaRow icon={Tags} label="Tags">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {item.currency || "NGN"}
                  </span>
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                    Transfer
                  </span>
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                    {tone.label}
                  </span>
                </div>
              </MetaRow>
            </div>
          </div>

          <div className="space-y-2.5 p-4 sm:space-y-3 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="flex size-5 items-center justify-center rounded-md bg-black/5 text-[10px] font-bold dark:bg-white/10">
                1
              </span>
              <p className="text-sm font-semibold">Receipt</p>
            </div>
            <div className="rounded-2xl bg-white/80 p-1 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setReceiptOpen(true)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-muted/60 sm:gap-3 sm:px-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-sky-500 text-white">
                  <FileText className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  Transfer proof
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "hidden rounded-full sm:inline-flex",
                    tone.badge,
                  )}
                >
                  {pending ? "Review" : tone.label}
                </Badge>
                <Eye className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            </div>

            {item.reviewNote ? (
              <p className="rounded-xl border border-black/5 bg-white/70 px-3 py-2 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/5">
                Note: {item.reviewNote}
              </p>
            ) : null}

            {pending ? (
              <div className="space-y-2.5 pt-1">
                <Input
                  placeholder="Note (required to reject)"
                  value={note}
                  onChange={(e) => onNote(e.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-background"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="rounded-full"
                    disabled={busy}
                    onClick={onReject}
                  >
                    <XCircle className="size-3.5" />
                    Reject
                  </Button>
                  <Button
                    className="rounded-full"
                    disabled={busy}
                    onClick={onVerify}
                  >
                    <CheckCircle2 className="size-3.5" />
                    Verify
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setReceiptOpen(true)}
                >
                  <FileText className="size-3.5" />
                  Receipt
                </Button>
                <Button variant="outline" className="rounded-full" disabled>
                  <CheckCircle2 className="size-3.5" />
                  Reviewed
                </Button>
              </div>
            )}
          </div>
        </div>
      </article>
      {viewer}
    </>
  );
}
