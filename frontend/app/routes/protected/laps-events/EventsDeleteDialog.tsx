import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<
  LapsEventsPage,
  "deleteId" | "setDeleteId" | "deleteTarget" | "remove"
>;

export function EventsDeleteDialog({
  deleteId,
  setDeleteId,
  deleteTarget,
  remove,
}: Props) {
  return (
    <Dialog
      open={Boolean(deleteId)}
      onOpenChange={(open) => !open && setDeleteId(null)}
    >
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-3xl sm:w-full">
        <DialogHeader>
          <DialogTitle>Delete this event?</DialogTitle>
          <DialogDescription>
            {deleteTarget
              ? `“${deleteTarget.title}” will be removed from the calendar permanently.`
              : "This event will be removed permanently."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => setDeleteId(null)}
          >
            Keep event
          </Button>
          <Button
            variant="destructive"
            className="rounded-full"
            disabled={remove.isPending || !deleteId}
            onClick={() => deleteId && remove.mutate(deleteId)}
          >
            <Trash2 className="size-4" />
            {remove.isPending ? "Deleting…" : "Yes, delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}