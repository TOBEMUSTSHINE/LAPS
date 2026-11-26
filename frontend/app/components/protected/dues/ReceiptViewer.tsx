import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileText } from "lucide-react";

export function ReceiptViewer({
  open,
  onOpenChange,
  url,
  title = "Transfer proof",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  title?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(92vh,860px)] w-[calc(100%-1rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-3xl">
        <DialogHeader className="space-y-1 border-b border-black/6 px-4 py-3.5 text-left dark:border-white/10 sm:px-5">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#012360]/10 text-[#012360] dark:bg-white/10 dark:text-white">
              <FileText className="size-4" />
            </span>
            Receipt
          </DialogTitle>
          <DialogDescription className="truncate text-sm text-muted-foreground">
            {title}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-auto bg-[#F4F6F9] p-3 dark:bg-black/40 sm:p-4">
          <img
            src={url}
            alt={title}
            className="mx-auto max-h-[min(72vh,720px)] w-full rounded-2xl object-contain bg-white shadow-sm dark:bg-card"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
