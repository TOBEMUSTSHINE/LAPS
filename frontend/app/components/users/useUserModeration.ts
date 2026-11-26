import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { createActityLog } from "@/lib/api";
import type { User } from "@/types";

export function useUserModeration({
  sessionUserId,
  onRosterRefresh,
}: {
  sessionUserId?: string;
  onRosterRefresh: () => void;
}) {
  const activityMutation = useMutation({
    mutationFn: createActityLog,
    onError: (error) => {
      console.log("Activity Log Error:", error);
    },
  });

  const confirmBan = async (banTarget: User, banDays: number) => {
    try {
      const banExpiresIn = banDays > 0 ? banDays * 24 * 60 * 60 : undefined;
      const durationLabel = banDays > 0 ? `${banDays} days` : "permanently";
      await authClient.admin.banUser({
        userId: banTarget._id,
        banReason: `Banned by admin for ${durationLabel}`,
        banExpiresIn,
      });
      toast.success(
        banDays > 0
          ? `${banTarget.name} banned for ${banDays} days`
          : `${banTarget.name} banned permanently`,
      );
      activityMutation.mutate({
        userId: sessionUserId!,
        action: "ban",
        details:
          banDays > 0
            ? `Temporarily banned ${banTarget.name} for ${durationLabel}.`
            : `Permanently banned ${banTarget.name}.`,
      });
      onRosterRefresh();
      return true;
    } catch (error) {
      console.error("Error banning user:", error);
      toast.error("Could not ban this account. Please try again.");
      return false;
    }
  };

  const confirmUnban = async (unbanTarget: User) => {
    try {
      await authClient.admin.unbanUser({ userId: unbanTarget._id });
      toast.success(`${unbanTarget.name} has been unbanned`);
      activityMutation.mutate({
        userId: sessionUserId!,
        action: "ban",
        details: `Restored access for ${unbanTarget.name}.`,
      });
      onRosterRefresh();
      return true;
    } catch (error) {
      console.error("Error unbanning user:", error);
      toast.error("Could not unban this account. Please try again.");
      return false;
    }
  };

  const confirmDelete = async (deleteTarget: User) => {
    try {
      const { error } = await authClient.admin.removeUser({
        userId: deleteTarget._id,
      });
      if (error) {
        toast.error("Failed to delete user.");
        return false;
      }
      toast.success(`${deleteTarget.name}'s account deleted`);
      onRosterRefresh();
      activityMutation.mutate({
        userId: sessionUserId!,
        action: "delete",
        details: `Removed ${deleteTarget.name} from LAPS membership.`,
      });
      return true;
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("An error occurred. Please try again.");
      return false;
    }
  };

  return { confirmBan, confirmUnban, confirmDelete };
}