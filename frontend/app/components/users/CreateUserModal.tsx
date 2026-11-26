import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Role, User } from "@/types";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type UserValues, userSchema } from "./create-user-schema";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { displayPhone, normalizeNigerianPhone } from "@/lib/nigerianPhone";
import { useMutation } from "@tanstack/react-query";
import { createActityLog, updateUser } from "@/lib/api";
import { socket } from "@/lib/socket";
import { displayStatusConfig, membershipStatusConfig } from "./statusBadge";
import { roleLabel } from "./CreateUserFieldCard";
import {
  CreateUserAccountPage,
  CreateUserMembershipPage,
  CreateUserProfilePage,
} from "./CreateUserModalPages";

interface UserModalProps {
  role: Role;
  user?: User;
  loading?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
  /** White CTA for dark navy headers */
  lightTrigger?: boolean;
}

const CreateUserModal = ({
  role,
  user,
  loading,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
  lightTrigger = false,
}: UserModalProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const [isCreating, setIsCreating] = useState(false);
  const [page, setPage] = useState(0);
  const isEdit = !!user;
  const label = roleLabel(role);
  const isStudent = role === "student";

  const schema = userSchema(isEdit);
  const form = useForm<UserValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      academicLevel: "100 Level",
      matricNumber: "",
      duesStatus: "unpaid",
      aiAccessActive: "inactive",
      status: "active",
    },
  });

  useEffect(() => {
    if (!open) return;
    setPage(0);
    if (user) {
      const phoneShown = displayPhone(user.phone);
      const membershipStatus =
        isStudent && user.status === "resigned"
          ? "withdrawn"
          : user.status || "active";
      form.reset({
        name: user.name,
        email: user.email,
        password: "",
        phone: phoneShown === "—" ? "" : phoneShown,
        academicLevel: user.academicLevel || "100 Level",
        matricNumber: user.matricNumber || user.pendingMatricNumber || "",
        duesStatus: user.duesStatus || "unpaid",
        aiAccessActive: user.aiAccessActive ? "active" : "inactive",
        status: membershipStatus,
      });
    } else {
      form.reset({
        name: "",
        email: "",
        password: "",
        phone: "",
        academicLevel: "100 Level",
        matricNumber: "",
        duesStatus: "unpaid",
        aiAccessActive: "inactive",
        status: "active",
      });
    }
  }, [open, user, form, isStudent]);

  const updateMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      toast.success("Account updated");
      setOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update account");
    },
  });

  const activityMutation = useMutation({
    mutationFn: createActityLog,
    onError: (error) => {
      console.log("Activity Log Error:", error);
    },
  });

  const onSubmit = async (data: UserValues) => {
    const matric = data.matricNumber?.trim();
    const phone = normalizeNigerianPhone(data.phone || "");
    if (!phone) {
      toast.error("Enter a valid Nigerian phone number");
      return;
    }
    const payload: Record<string, unknown> = {
      name: data.name,
      email: data.email,
      role,
      status: data.status,
      phone,
    };

    if (isStudent) {
      payload.department = "Physiotherapy";
      payload.academicLevel = data.academicLevel;
      payload.matricNumber = matric || undefined;
      payload.pendingMatricNumber = matric ? undefined : "provisional";
      payload.matricStatus = matric ? "verified" : "provisional";
      payload.isProvisional = !matric;
      payload.duesStatus = data.duesStatus;
      payload.aiAccessActive = data.aiAccessActive === "active";
    }

    if (isEdit && user) {
      if (data.password) payload.password = data.password;
      updateMutation.mutate({
        userId: user._id,
        userData: payload,
      });
      return;
    }

    setIsCreating(true);
    try {
      const { error, data: createdUser } = await authClient.admin.createUser({
        name: data.name,
        email: data.email,
        password: data.password!,
        role: role as "admin" | "user",
        data: payload,
      });

      if (error) throw error;

      socket.emit("notify_user_created");
      toast.success(`${label} created`);
      if (createdUser) {
        activityMutation.mutate({
          userId: createdUser.user.id,
          action: "create",
          details: `${label} account created for ${createdUser.user.name}`,
        });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not create account";
      toast.error(message);
    } finally {
      setIsCreating(false);
    }
  };

  const isLoading = loading || isCreating || updateMutation.isPending;

  const pages = isStudent
    ? (["Profile", "Membership", "Account"] as const)
    : (["Profile", "Account"] as const);
  const pageCount = pages.length;
  const pageLabel = pages[page] ?? pages[0];

  const watchedName = form.watch("name");
  const watchedStatus = form.watch("status") || "active";
  const statusConfig =
    isEdit && user
      ? displayStatusConfig({ ...user, status: watchedStatus as typeof user.status })
      : membershipStatusConfig(watchedStatus);
  const initials = (watchedName || user?.name || label)
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  const goNext = async () => {
    const fieldsByPage: (keyof UserValues)[][] = isStudent
      ? [
          ["name", "email", "phone", "password"],
          ["academicLevel", "matricNumber", "duesStatus", "aiAccessActive"],
          ["status"],
        ]
      : [
          ["name", "email", "phone", "password"],
          ["status"],
        ];
    const ok = await form.trigger(fieldsByPage[page] ?? []);
    if (!ok) return;
    setPage((p) => Math.min(pageCount - 1, p + 1));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!hideTrigger ? (
        <DialogTrigger asChild>
          {isEdit ? (
            <Button variant="outline" disabled={loading}>
              Edit
            </Button>
          ) : (
            <Button
              className={
                lightTrigger
                  ? "gap-2 rounded-full border-0 bg-white text-[#012360] shadow-sm hover:bg-white/90"
                  : "gap-2 rounded-full"
              }
            >
              <Plus size={16} /> Add {label}
            </Button>
          )}
        </DialogTrigger>
      ) : null}
      <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
        <div className="border-b px-5 pb-4 pt-5">
          <DialogHeader className="space-y-3 text-left">
            <div className="flex items-center gap-3 pr-6">
              <Avatar className="size-12 shrink-0">
                <AvatarImage src={user?.image || ""} />
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-lg font-semibold">
                  {isEdit ? `Edit ${label}` : `Add ${label}`}
                </DialogTitle>
                <DialogDescription className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="rounded-full capitalize">
                    {label}
                  </Badge>
                  {isEdit ? (
                    <Badge
                      variant="outline"
                      className={`rounded-full ${statusConfig.color}`}
                    >
                      {statusConfig.label}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="rounded-full">
                      New account
                    </Badge>
                  )}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-3 px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {pageLabel}
              </p>
              <p className="text-xs tabular-nums text-muted-foreground">
                Page {page + 1}/{pageCount}
              </p>
            </div>

            {page === 0 ? (
              <CreateUserProfilePage control={form.control} isEdit={isEdit} />
            ) : null}

            {isStudent && page === 1 ? (
              <CreateUserMembershipPage control={form.control} />
            ) : null}

            {page === pageCount - 1 ? (
              <CreateUserAccountPage
                control={form.control}
                role={role}
                isEdit={isEdit}
                user={user}
                label={label}
                isLoading={isLoading}
              />
            ) : null}
          </div>

          <div className="space-y-2 border-t px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft className="size-4" />
                Prev
              </Button>
              <div className="flex items-center gap-1.5">
                {pages.map((name, index) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={`Go to ${name}`}
                    onClick={() => setPage(index)}
                    className={
                      index === page
                        ? "size-2 rounded-full bg-primary"
                        : "size-2 rounded-full bg-muted-foreground/30"
                    }
                  />
                ))}
              </div>
              {page < pageCount - 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => void goNext()}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateUserModal;