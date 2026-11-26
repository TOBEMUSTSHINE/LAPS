import { authClient } from "@/lib/auth-client";
import type { Role, User } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getUsers, getUserStats } from "@/lib/api";
import GlobalSearch from "@/components/global/GlobalSearch";
import CustomPagination from "@/components/global/CustomPagination";
import CreateUserModal from "./CreateUserModal";
import { socket } from "@/lib/socket";
import { DetailsSheet } from "./DetailsSheet";
import StatsCards from "@/components/global/StatsCards";
import {
  DashCard,
  DashPage,
  PageHeader,
} from "@/components/dashboard/shell";
import { UserModerationDialogs } from "./UserModerationDialogs";
import { UserRosterCard } from "./UserRosterCard";
import { StudentRosterCard } from "./StudentRosterCard";
import { StudentRosterStats } from "./StudentRosterStats";
import { StudentLayoutMenu } from "./StudentLayoutMenu";
import {
  StudentLevelTabs,
  type StudentLevelTab,
} from "./StudentLevelTabs";
import {
  STUDENT_ROSTER_LAYOUT_KEY,
  type StudentRosterLayout,
} from "./student-roster-types";
import { useUserModeration } from "./useUserModeration";
import { cn } from "@/lib/utils";

function readStudentLayout(): StudentRosterLayout {
  if (typeof window === "undefined") return "cards";
  const stored = window.localStorage.getItem(STUDENT_ROSTER_LAYOUT_KEY);
  if (stored === "cards" || stored === "grid" || stored === "compact") {
    return stored;
  }
  return "cards";
}

interface UserManagementProps {
  role: Role | "staff";
  title: string;
  description: string;
}

const UserManagement = ({ role, title, description }: UserManagementProps) => {
  const [page, setPage] = useState(1);
  const [levelTab, setLevelTab] = useState<StudentLevelTab>("All");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const [unbanTarget, setUnbanTarget] = useState<User | null>(null);
  const [banDays, setBanDays] = useState<number>(7);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [studentLayout, setStudentLayout] =
    useState<StudentRosterLayout>("cards");
  const { data: session } = authClient.useSession();

  useEffect(() => {
    setStudentLayout(readStudentLayout());
  }, []);

  const setLayout = (next: StudentRosterLayout) => {
    setStudentLayout(next);
    window.localStorage.setItem(STUDENT_ROSTER_LAYOUT_KEY, next);
  };
  const canModerate =
    session?.user.role === "admin" || session?.user.role === "superadmin";

  const isStudent = role === "student";
  const academicLevel =
    isStudent && levelTab !== "All" ? levelTab : undefined;
  const pageLimit = isStudent ? 24 : 10;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["users", role, page, pageLimit, academicLevel ?? "all"],
    queryFn: () =>
      getUsers({ role, page, limit: pageLimit, academicLevel }),
    placeholderData: (previousData) => previousData,
  });
  const rosterStats = useQuery({
    queryKey: ["users", "stats", role],
    queryFn: () => getUserStats(role),
  });

  const users = data?.res || [];
  const pagination = data?.pagination;
  const refetchStats = rosterStats.refetch;

  useEffect(() => {
    if (!socket.connected) socket.connect();
    const handleUpdate = () => {
      refetch();
      void refetchStats();
    };
    socket.on("notify_user_updated", handleUpdate);
    socket.on("notify_user_created", handleUpdate);
    return () => {
      socket.off("notify_user_updated", handleUpdate);
      socket.off("notify_user_created", handleUpdate);
    };
  }, [refetch, refetchStats]);

  const refreshRoster = () => {
    refetch();
    void refetchStats();
  };

  const { confirmBan, confirmUnban, confirmDelete } = useUserModeration({
    sessionUserId: session?.user.id,
    onRosterRefresh: refreshRoster,
  });

  const handleConfirmBan = async () => {
    if (!banTarget) return;
    setLoading(true);
    const ok = await confirmBan(banTarget, banDays);
    setLoading(false);
    if (ok) {
      setBanTarget(null);
      setBanDays(7);
    }
  };

  const handleConfirmUnban = async () => {
    if (!unbanTarget) return;
    setLoading(true);
    const ok = await confirmUnban(unbanTarget);
    setLoading(false);
    if (ok) setUnbanTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    await confirmDelete(deleteTarget);
    setLoading(false);
    setDeleteTarget(null);
  };

  const filteredUsers = useMemo(
    () =>
      users.filter((user) =>
        user?.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [users, search],
  );

  const openEdit = (user: User) => {
    setEditUser(user);
    setEditOpen(true);
  };

  const selectLevel = (next: StudentLevelTab) => {
    setLevelTab(next);
    setPage(1);
  };

  const shown = filteredUsers.length;

  if (isError) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <h1 className="text-base font-semibold text-destructive">
          Failed to load data. Please refresh.
        </h1>
      </div>
    );
  }

  return (
    <DashPage className="min-w-0 overflow-x-clip">
      <PageHeader
        title={title}
        subtitle={description}
        action={
          <CreateUserModal role={role === "staff" ? "admin" : role} />
        }
      />

      {isStudent ? (
        <StudentRosterStats stats={rosterStats.data} />
      ) : (
        <StatsCards stats={rosterStats.data} role={role} />
      )}

      <DetailsSheet
        user={selectedUser}
        users={filteredUsers ?? []}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onUserChange={setSelectedUser}
      />

      {editUser ? (
        <CreateUserModal
          role={role}
          user={editUser}
          loading={loading}
          hideTrigger
          open={editOpen}
          onOpenChange={(next) => {
            setEditOpen(next);
            if (!next) setEditUser(null);
          }}
        />
      ) : null}

      <UserModerationDialogs
        deleteTarget={deleteTarget}
        onDeleteClose={() => setDeleteTarget(null)}
        onConfirmDelete={() => void handleConfirmDelete()}
        banTarget={banTarget}
        banDays={banDays}
        onBanDaysChange={setBanDays}
        onBanClose={() => {
          setBanTarget(null);
          setBanDays(7);
        }}
        onConfirmBan={() => void handleConfirmBan()}
        unbanTarget={unbanTarget}
        onUnbanClose={() => setUnbanTarget(null)}
        onConfirmUnban={() => void handleConfirmUnban()}
        loading={loading}
      />

      {isStudent ? (
        <section className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Student members
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {shown} shown
                {levelTab !== "All" ? ` · ${levelTab}` : ""} · tap a card for
                details
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
              <StudentLayoutMenu
                layout={studentLayout}
                onChange={setLayout}
              />
              <GlobalSearch
                search={search}
                setSearch={setSearch}
                title={title}
                className="w-full max-w-none sm:max-w-xs"
              />
            </div>
          </div>

          <StudentLevelTabs value={levelTab} onChange={selectLevel} />

          <div
            className={cn(
              "grid w-full min-w-0 gap-3",
              studentLayout === "grid" &&
                "grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]",
              studentLayout === "compact" && "gap-2",
            )}
          >
            {isLoading && filteredUsers.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-3xl bg-muted/60"
                />
              ))
            ) : filteredUsers.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white px-4 py-12 text-center text-sm text-muted-foreground shadow-[0_10px_30px_-20px_rgba(15,23,42,0.28)] dark:bg-card">
                {levelTab === "All"
                  ? "No records found."
                  : `No students in ${levelTab} yet.`}
              </div>
            ) : (
              filteredUsers.map((user) => (
                <StudentRosterCard
                  key={user._id}
                  user={user}
                  layout={studentLayout}
                  canModerate={canModerate}
                  loading={loading}
                  onView={(u) => {
                    setSelectedUser(u);
                    setIsSheetOpen(true);
                  }}
                  onEdit={openEdit}
                  onBan={(u) => {
                    setBanDays(7);
                    setBanTarget(u);
                  }}
                  onUnban={setUnbanTarget}
                  onDelete={setDeleteTarget}
                />
              ))
            )}
          </div>

          <CustomPagination
            loading={isLoading}
            totalPages={pagination?.totalPages || 0}
            currentPage={pagination?.currentPage || 0}
            setPage={setPage}
          />
        </section>
      ) : (
        <DashCard className="min-w-0 space-y-4 p-3! sm:p-5!">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-tight">
                {shown} accounts shown
              </p>
              <p className="text-xs text-muted-foreground">
                Search, call, or manage each account from the menu.
              </p>
            </div>
            <GlobalSearch
              search={search}
              setSearch={setSearch}
              title={title}
              className="w-full max-w-none sm:max-w-md"
            />
          </div>

          <div className="grid gap-3">
            {isLoading && filteredUsers.length === 0 ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-muted/60"
                />
              ))
            ) : filteredUsers?.length === 0 ? (
              <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                No records found.
              </div>
            ) : (
              filteredUsers?.map((user) => (
                <UserRosterCard
                  key={user._id}
                  user={user}
                  role={role}
                  canModerate={canModerate}
                  loading={loading}
                  onView={(u) => {
                    setSelectedUser(u);
                    setIsSheetOpen(true);
                  }}
                  onEdit={openEdit}
                  onBan={(u) => {
                    setBanDays(7);
                    setBanTarget(u);
                  }}
                  onUnban={setUnbanTarget}
                  onDelete={setDeleteTarget}
                />
              ))
            )}
          </div>

          <CustomPagination
            loading={isLoading}
            totalPages={pagination?.totalPages || 0}
            currentPage={pagination?.currentPage || 0}
            setPage={setPage}
          />
        </DashCard>
      )}
    </DashPage>
  );
};

export default UserManagement;