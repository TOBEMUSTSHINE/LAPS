import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  EyeOff,
  Loader2,
  MessageSquareWarning,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createComplaint, listMyComplaints } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";
import type { ComplaintCategory, ComplaintStatus } from "@/types";

export function meta() {
  return [{ title: "Anonymous complaints · LAPS" }];
}

const CATEGORIES: { value: ComplaintCategory; label: string; hint: string }[] = [
  { value: "academics", label: "Academics", hint: "Classes, lecturers, curriculum" },
  { value: "welfare", label: "Welfare", hint: "Student wellbeing & support" },
  { value: "facilities", label: "Facilities", hint: "Labs, rooms, equipment" },
  { value: "leadership", label: "Leadership", hint: "Association or department leadership" },
  { value: "harassment", label: "Harassment", hint: "Unsafe or hostile behaviour" },
  { value: "other", label: "Other", hint: "Anything else in the department" },
];

function statusTone(status: ComplaintStatus) {
  if (status === "resolved") return "bg-emerald-50 text-emerald-700 border-emerald-100";
  if (status === "dismissed") return "bg-slate-100 text-slate-600 border-slate-200";
  if (status === "reviewing") return "bg-amber-50 text-amber-800 border-amber-100";
  return "bg-[#012360]/8 text-[#012360] border-[#012360]/10";
}

export default function StudentComplaints() {
  const client = useQueryClient();
  const [category, setCategory] = useState<ComplaintCategory | "">("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const mine = useQuery({
    queryKey: ["my-complaints"],
    queryFn: listMyComplaints,
  });

  const submit = useMutation({
    mutationFn: () =>
      createComplaint({
        category: category as ComplaintCategory,
        subject: subject.trim() || undefined,
        message: message.trim(),
      }),
    onSuccess: () => {
      toast.success("Complaint sent anonymously");
      setCategory("");
      setSubject("");
      setMessage("");
      client.invalidateQueries({ queryKey: ["my-complaints"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const canSubmit =
    Boolean(category) && message.trim().length >= 10 && !submit.isPending;

  return (
    <DashPage>
      <PageHeader
        title="Speak up safely"
        subtitle="Share feedback or a complaint about life in the department. Admins never see who sent it."
      />

      <DashCard delay={40} className="space-y-4 border-[#012360]/12 bg-[linear-gradient(160deg,#eef3fb_0%,#ffffff_55%,#f7e6ec_140%)]">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#012360] text-white shadow-[0_12px_28px_-16px_rgba(1,35,96,0.8)]">
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 space-y-1.5">
            <p className="text-lg font-semibold tracking-tight text-[#012360]">
              Your identity stays hidden
            </p>
            <p className="text-sm leading-relaxed text-[#012360]/80">
              LAPS was designed so department admins and super admins receive your
              message without your name, matric number, email, or profile. You can
              speak freely about academics, welfare, facilities, leadership, or
              anything else — with privacy built in.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-[#012360] ring-1 ring-[#012360]/10">
                <EyeOff className="size-3.5" />
                Anonymous to staff
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-[#012360] ring-1 ring-[#012360]/10">
                <MessageSquareWarning className="size-3.5" />
                Safe channel for feedback
              </span>
            </div>
          </div>
        </div>
      </DashCard>

      <DashCard delay={90} className="space-y-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            New anonymous complaint
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Be clear and respectful. Focus on what happened and what needs attention.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="complaint-category">Category</Label>
          <Select
            value={category || undefined}
            onValueChange={(value) => setCategory(value as ComplaintCategory)}
          >
            <SelectTrigger id="complaint-category" className="h-11 rounded-xl">
              <SelectValue placeholder="What is this about?" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {category ? (
            <p className="text-[11px] text-muted-foreground">
              {CATEGORIES.find((item) => item.value === category)?.hint}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="complaint-subject">
            Subject{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="complaint-subject"
            className="h-11 rounded-xl"
            maxLength={120}
            placeholder="Short headline for your concern"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="complaint-message">Your message</Label>
          <Textarea
            id="complaint-message"
            className="min-h-36 rounded-xl"
            maxLength={4000}
            placeholder="Describe what you are going through or what you want leadership to know…"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <p className="text-[11px] text-muted-foreground">
            {message.trim().length}/4000 · minimum 10 characters
          </p>
        </div>

        <div className="rounded-2xl border border-[#012360]/10 bg-[#012360]/[0.03] px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          By submitting, you confirm this is sent <strong className="text-foreground">without
          revealing your identity</strong> to admins. Only the category, subject, and
          message are shared.
        </div>

        <Button
          type="button"
          className="h-11 w-full rounded-full bg-[#012360] hover:bg-[#0d357d] sm:w-auto sm:px-8"
          disabled={!canSubmit}
          onClick={() => submit.mutate()}
        >
          {submit.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ShieldCheck className="size-4" />
          )}
          {submit.isPending ? "Sending…" : "Send anonymously"}
        </Button>
      </DashCard>

      <DashCard delay={140} className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Your submissions
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Visible only to you — staff still cannot see who filed them.
            </p>
          </div>
          <Badge variant="outline" className="rounded-full">
            {(mine.data ?? []).length}
          </Badge>
        </div>

        {mine.isError ? (
          <p className="text-sm text-destructive">{queryError(mine.error)}</p>
        ) : null}

        {mine.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (mine.data ?? []).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-black/8 bg-[#f3f6fb] px-4 py-6 text-center text-sm text-muted-foreground">
            No complaints yet. When you send one, it appears here privately.
          </p>
        ) : (
          <ul className="space-y-3">
            {(mine.data ?? []).map((item) => (
              <li
                key={item._id}
                className="rounded-2xl border border-black/5 bg-[#f8fafc] px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium capitalize">
                    {item.category}
                    {item.subject ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {item.subject}
                      </span>
                    ) : null}
                  </p>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${statusTone(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {item.message}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {formatWhen(item.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </DashCard>
    </DashPage>
  );
}
