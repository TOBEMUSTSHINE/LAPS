import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UploadButton } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import { ACADEMIC_LEVELS } from "@/components/laps/format";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileUp, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { deleteFile } from "@/lib/api";

export type ResourceForm = {
  title: string;
  description: string;
  subject: string;
  courseCode: string;
  academicLevel: string;
  fileUrl: string;
};

export const EMPTY_RESOURCE_FORM: ResourceForm = {
  title: "",
  description: "",
  subject: "",
  courseCode: "",
  academicLevel: "100 Level",
  fileUrl: "",
};

export default function ResourceComposer({
  form,
  setForm,
  pending,
  onSave,
  flush = false,
}: {
  form: ResourceForm;
  setForm: (next: ResourceForm | ((prev: ResourceForm) => ResourceForm)) => void;
  pending: boolean;
  onSave: () => void;
  flush?: boolean;
}) {
  return (
    <div
      className={cn(
        "space-y-4",
        !flush &&
          "resource-rise resource-rise-delay-4 rounded-[28px] bg-white p-5 shadow-[0_16px_40px_-28px_rgba(15,23,42,0.35)] dark:bg-card",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Publish
          </p>
          <h2 className="mt-1 text-base font-semibold tracking-tight">
            Add learning resource
          </h2>
        </div>
        <span className="flex size-10 items-center justify-center rounded-2xl bg-[#012360]/[0.07] text-[#012360] dark:bg-white/10 dark:text-blue-100">
          <FileUp className="size-4" />
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Input
          placeholder="Title"
          value={form.title}
          onChange={(event) =>
            setForm({ ...form, title: event.target.value })
          }
          className="rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
        />
        <Input
          placeholder="Course code"
          value={form.courseCode}
          onChange={(event) =>
            setForm({ ...form, courseCode: event.target.value })
          }
          className="rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
        />
        <Input
          placeholder="Subject"
          value={form.subject}
          onChange={(event) =>
            setForm({ ...form, subject: event.target.value })
          }
          className="rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
        />
        <Select
          value={form.academicLevel}
          onValueChange={(academicLevel) =>
            setForm({ ...form, academicLevel })
          }
        >
          <SelectTrigger className="rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACADEMIC_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Textarea
          className="min-h-24 rounded-2xl border-0 bg-[#F4F6F9] sm:col-span-2 dark:bg-white/5"
          placeholder="Description for physiotherapy students"
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">PDF file</p>
        {form.fileUrl ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#E8EEF7] px-4 py-3 dark:bg-white/10">
            <p className="text-sm font-medium text-[#012360] dark:text-blue-100">
              PDF attached and ready to publish
            </p>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8 rounded-full"
              onClick={async () => {
                const previousUrl = form.fileUrl;
                setForm((current) => ({ ...current, fileUrl: "" }));
                if (previousUrl) {
                  try {
                    await deleteFile({ file: previousUrl });
                  } catch (error) {
                    console.warn("UploadThing remove cleanup failed", error);
                  }
                }
              }}
              aria-label="Remove file"
            >
              <X className="size-4" />
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-[#012360]/25 bg-[#F4F6F9] px-4 py-5 dark:border-white/20 dark:bg-white/5">
            <p className="mb-3 text-center text-xs text-muted-foreground">
              Upload a physiotherapy course PDF or DOCX (up to 64MB)
            </p>
            <div className="flex w-full justify-center [&_label]:w-full! [&_label]:max-w-none!">
              <UploadButton
                endpoint="pdfUploader"
                content={{
                  button: "Choose File",
                  allowedContent: "PDF, DOCX, TXT · 64MB",
                }}
                appearance={{
                  container: "w-full flex flex-col items-center gap-2",
                  button:
                    "relative! w-full! max-w-xs! rounded-full! h-11! px-6! text-sm! font-semibold! bg-[#012360]! text-white! ut-ready:!bg-[#012360] ut-ready:!text-white ut-uploading:!bg-[#0D357D] after:bg-[#012360]!",
                  allowedContent: "text-xs! text-muted-foreground! visible!",
                }}
                onClientUploadComplete={(files) => {
                  const url = files?.[0]?.ufsUrl;
                  if (url) setForm((current) => ({ ...current, fileUrl: url }));
                }}
                onUploadError={(error) => {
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

      <Button
        className="w-full rounded-full bg-[#012360] hover:bg-[#0D357D]"
        disabled={!form.title || pending}
        onClick={onSave}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Saving…
          </>
        ) : (
          "Save resource"
        )}
      </Button>
    </div>
  );
}
