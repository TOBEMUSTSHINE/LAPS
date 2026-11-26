import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { UploadButton } from "@/lib/uploadthing";
import { authClient } from "@/lib/auth-client";
import type { EventDraft } from "./types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<LapsEventsPage, "draft" | "setDraft">;

export function EventBannerField({ draft, setDraft }: Props) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Event banner</Label>
      {draft.coverUrl ? (
        <div className="relative rounded-2xl border border-black/5 bg-white p-2.5 dark:border-white/10 dark:bg-card">
          <div className="overflow-hidden rounded-[1.15rem] bg-muted">
            <img
              src={draft.coverUrl}
              alt="Event banner preview"
              className="aspect-16/10 w-full object-cover object-center"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              setDraft((current: EventDraft) => ({ ...current, coverUrl: "" }))
            }
            className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/70"
            aria-label="Remove banner"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-primary/25 bg-primary/3 px-4 py-8 text-center dark:bg-primary/10">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ImagePlus className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">Upload a banner</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Required · landscape image, up to 4MB
            </p>
          </div>
          <UploadButton
            endpoint="imageUploader"
            onClientUploadComplete={(files) => {
              const next = files?.[0]?.ufsUrl;
              if (next) {
                setDraft((current: EventDraft) => ({
                  ...current,
                  coverUrl: next,
                }));
                toast.success("Banner uploaded");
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
                "bg-primary text-primary-foreground ut-ready:bg-primary ut-ready:text-primary-foreground ut-uploading:bg-primary/80 after:bg-primary rounded-full h-11 px-5 text-sm font-semibold",
              allowedContent: "text-xs text-muted-foreground",
              container: "flex flex-col items-center gap-1",
            }}
          />
        </div>
      )}
    </div>
  );
}