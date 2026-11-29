import { ImagePlus, Pencil, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadButton } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import type { ArticleForm } from "./article-form";

export default function ArticleComposer({
  form,
  setForm,
  editingId,
  busy,
  onSubmit,
  onCancel,
}: {
  form: ArticleForm;
  setForm: (next: ArticleForm | ((prev: ArticleForm) => ArticleForm)) => void;
  editingId: string | null;
  busy: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="article-rise article-rise-d4 space-y-4 rounded-[28px] bg-white p-5 shadow-[0_14px_36px_-26px_rgba(15,23,42,0.35)] dark:bg-card xl:sticky xl:top-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Studio
          </p>
          <h2 className="mt-1 text-base font-semibold tracking-tight">
            {editingId ? "Edit article" : "New article"}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {editingId
              ? "Update the story, cover, or tags, then save."
              : "Save as a draft first, then publish when ready."}
          </p>
        </div>
        {editingId ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Cover image</Label>
        {form.coverUrl ? (
          <div className="relative rounded-2xl border border-black/5 bg-white p-2.5 dark:border-white/10 dark:bg-card">
            <div className="overflow-hidden rounded-[1.15rem] bg-[#E8EEF7] dark:bg-[#0b1a36]">
              <img
                src={form.coverUrl}
                alt="Cover preview"
                className="aspect-16/10 w-full object-cover object-center"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((current) => ({ ...current, coverUrl: "" }))
              }
              className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/70"
              aria-label="Remove cover"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#F4F6F9] px-4 py-6 text-center dark:bg-white/5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#012360]/8 text-[#012360] dark:bg-white/10 dark:text-blue-100">
              <ImagePlus className="size-4" />
            </span>
            <p className="text-xs text-muted-foreground">
              Optional cover for the public news page
            </p>
            <UploadButton
              endpoint="imageUploader"
              onClientUploadComplete={(files) => {
                const next = files?.[0]?.ufsUrl;
                if (next) {
                  setForm((current) => ({ ...current, coverUrl: next }));
                  void toast.success("Cover uploaded");
                }
              }}
              onUploadError={(error) => {
                void toast.error(error.message || "Upload failed");
              }}
              headers={async () => {
                const current = await authClient.getSession();
                return {
                  Authorization: `Bearer ${current.data?.session.token}`,
                };
              }}
              appearance={{
                button:
                  "bg-[#012360] text-white ut-ready:bg-[#012360] ut-ready:text-white ut-uploading:bg-[#012360]/80 after:bg-[#012360] rounded-full h-10 px-4 text-sm font-semibold",
                allowedContent: "hidden",
              }}
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="article-title">Title</Label>
        <Input
          id="article-title"
          value={form.title}
          placeholder="Headline"
          className="h-11 rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
          onChange={(event) =>
            setForm((current) => ({ ...current, title: event.target.value }))
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="article-excerpt">Excerpt</Label>
        <Input
          id="article-excerpt"
          value={form.excerpt}
          placeholder="Short summary for cards"
          className="h-11 rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
          onChange={(event) =>
            setForm((current) => ({ ...current, excerpt: event.target.value }))
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="article-tags">Tags</Label>
        <Input
          id="article-tags"
          value={form.tags}
          placeholder="congress, dues, clinic"
          className="h-11 rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
          onChange={(event) =>
            setForm((current) => ({ ...current, tags: event.target.value }))
          }
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="article-body">Body</Label>
        <Textarea
          id="article-body"
          value={form.body}
          placeholder="Full article copy. Wrap key phrases in *asterisks* for yellow emphasis."
          className="min-h-40 rounded-2xl border-0 bg-[#F4F6F9] dark:bg-white/5"
          onChange={(event) =>
            setForm((current) => ({ ...current, body: event.target.value }))
          }
        />
        <p className="text-[11px] text-muted-foreground">
          Tip: use <span className="font-semibold text-[#C8890A]">*like this*</span>{" "}
          around words or short phrases that should stand out in gold.
        </p>
      </div>

      <Button
        className="h-11 w-full rounded-full bg-[#012360] hover:bg-[#0D357D]"
        disabled={!form.title.trim() || !form.body.trim() || busy}
        onClick={onSubmit}
      >
        {editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}
        {busy ? "Saving…" : editingId ? "Save changes" : "Save draft"}
      </Button>
    </div>
  );
}
