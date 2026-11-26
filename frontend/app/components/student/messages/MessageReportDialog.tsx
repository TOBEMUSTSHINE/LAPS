import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function MessageReportDialog({
  open,
  onOpenChange,
  peerName,
  reason,
  onReasonChange,
  onSubmit,
  pending,
  canSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  peerName?: string | null;
  reason: string;
  onReasonChange: (value: string) => void;
  onSubmit: () => void;
  pending: boolean;
  canSubmit: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm gap-0 overflow-hidden rounded-3xl p-0">
        <div className="border-b px-5 pb-3 pt-5">
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle>Report conversation</DialogTitle>
            <DialogDescription>
              Tell moderators what went wrong with {peerName || "this chat"}.
            </DialogDescription>
          </DialogHeader>
        </div>
        <form
          className="space-y-3 px-5 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) onSubmit();
          }}
        >
          <Input
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
            placeholder="Reason"
            className="h-11 rounded-2xl"
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 rounded-full"
              disabled={!reason.trim() || pending}
            >
              {pending ? "Sending…" : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}