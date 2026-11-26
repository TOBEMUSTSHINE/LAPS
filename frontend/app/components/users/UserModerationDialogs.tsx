import type { User } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BAN_DURATION_OPTIONS } from "./user-management-constants";

export function UserModerationDialogs({
  deleteTarget,
  onDeleteClose,
  onConfirmDelete,
  banTarget,
  banDays,
  onBanDaysChange,
  onBanClose,
  onConfirmBan,
  unbanTarget,
  onUnbanClose,
  onConfirmUnban,
  loading,
}: {
  deleteTarget: User | null;
  onDeleteClose: () => void;
  onConfirmDelete: () => void;
  banTarget: User | null;
  banDays: number;
  onBanDaysChange: (days: number) => void;
  onBanClose: () => void;
  onConfirmBan: () => void;
  unbanTarget: User | null;
  onUnbanClose: () => void;
  onConfirmUnban: () => void;
  loading: boolean;
}) {
  return (
    <>
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && onDeleteClose()}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
          <div className="border-b px-5 pb-4 pt-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle>Delete account?</DialogTitle>
              <DialogDescription>
                Permanently remove{" "}
                <span className="font-semibold text-foreground">
                  {deleteTarget?.name}
                </span>
                . This cannot be undone.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="flex gap-2 px-5 py-4">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={onDeleteClose}
            >
              Keep account
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-full"
              disabled={loading}
              onClick={onConfirmDelete}
            >
              {loading ? "Deleting…" : "Yes, delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => {
          if (!open) onBanClose();
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
          <div className="border-b px-5 pb-4 pt-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle>Ban student</DialogTitle>
              <DialogDescription>
                Choose how long to ban{" "}
                <span className="font-semibold text-foreground">
                  {banTarget?.name}
                </span>
                .
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="space-y-3 px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Ban duration
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {BAN_DURATION_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => onBanDaysChange(option.days)}
                  className={cn(
                    "rounded-2xl border px-3 py-3 text-sm font-semibold transition",
                    banDays === option.days
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-black/6 bg-muted/40 text-foreground hover:bg-muted dark:border-white/10",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 border-t px-5 py-4">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={onBanClose}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 rounded-full"
              disabled={loading}
              onClick={onConfirmBan}
            >
              {loading ? "Banning…" : "Confirm ban"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(unbanTarget)}
        onOpenChange={(open) => !open && onUnbanClose()}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
          <div className="border-b px-5 pb-4 pt-5">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle>Unban student?</DialogTitle>
              <DialogDescription>
                Restore access for{" "}
                <span className="font-semibold text-foreground">
                  {unbanTarget?.name}
                </span>
                .
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="flex gap-2 px-5 py-4">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={onUnbanClose}
            >
              Keep banned
            </Button>
            <Button
              className="flex-1 rounded-full"
              disabled={loading}
              onClick={onConfirmUnban}
            >
              {loading ? "Unbanning…" : "Yes, unban"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}