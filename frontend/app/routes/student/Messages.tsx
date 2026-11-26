import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  Clock3,
  MessageSquare,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  acceptChatRequest,
  declineChatRequest,
  listChatThreads,
  listClassmates,
  requestChat,
} from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { ChatThread, ClassmateProfile } from "@/types";

export function meta() {
  return [{ title: "Messages · LAPS" }];
}

type Tab = "classmates" | "requests" | "chats";

function initials(name?: string | null) {
  return (name || "S")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function statusTone(status?: string | null) {
  if (status === "accepted") return "success" as const;
  if (status === "pending") return "warning" as const;
  if (status === "expired" || status === "declined") return "danger" as const;
  return "neutral" as const;
}

function ClassmateRow({
  mate,
  onRequest,
  requesting,
}: {
  mate: ClassmateProfile;
  onRequest: (id: string) => void;
  requesting: boolean;
}) {
  const status = mate.threadStatus;
  const canOpen =
    mate.threadId &&
    (status === "accepted" || status === "pending" || status === "expired");

  return (
    <div className="flex items-center gap-3 border-b border-black/5 py-3 last:border-0 dark:border-white/10">
      <Avatar className="size-11 rounded-full">
        <AvatarImage src={mate.image || undefined} className="object-cover" />
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {initials(mate.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold tracking-tight">
          {mate.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {mate.academicLevel || "Level not set"} ·{" "}
          {mate.matricNumber || "Provisional"}
        </p>
      </div>
      <div className="hidden sm:block">
        <StatusPill tone={statusTone(status)}>
          {status || "Available"}
        </StatusPill>
      </div>
      <div className="shrink-0">
        {!status || status === "declined" ? (
          <Button
            size="sm"
            className="rounded-full"
            disabled={requesting}
            onClick={() => onRequest(mate._id)}
          >
            <MessageSquare className="mr-1.5 size-3.5" />
            <span className="hidden sm:inline">Request chat</span>
            <span className="sm:hidden">Chat</span>
          </Button>
        ) : null}
        {status === "pending" && mate.isRequester ? (
          <Button size="sm" variant="outline" className="rounded-full" disabled>
            Sent
          </Button>
        ) : null}
        {status === "pending" && !mate.isRequester && canOpen ? (
          <Button asChild size="sm" className="rounded-full">
            <Link to={`/app/messages/${mate.threadId}`}>Respond</Link>
          </Button>
        ) : null}
        {status && status !== "pending" && canOpen ? (
          <Button asChild size="sm" variant="outline" className="rounded-full">
            <Link to={`/app/messages/${mate.threadId}`}>Open</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function RequestCard({
  thread,
  onAccept,
  onDecline,
  busy,
}: {
  thread: ChatThread;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  busy: boolean;
}) {
  const peer = thread.peer;
  return (
    <DashCard className="flex items-start gap-3">
      <Avatar className="size-12 rounded-2xl">
        <AvatarImage src={peer?.image || undefined} className="object-cover" />
        <AvatarFallback className="rounded-2xl bg-primary/10 text-primary">
          {initials(peer?.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{peer?.name || "Classmate"}</p>
        <p className="text-xs text-muted-foreground">
          Wants to chat · 20 minutes after their first message
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            className="rounded-full"
            disabled={busy}
            onClick={() => onAccept(thread._id)}
          >
            <Check className="mr-1.5 size-3.5" />
            Accept
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full"
            disabled={busy}
            onClick={() => onDecline(thread._id)}
          >
            <X className="mr-1.5 size-3.5" />
            Decline
          </Button>
        </div>
      </div>
    </DashCard>
  );
}

export default function Messages() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [tab, setTab] = useState<Tab>("classmates");
  const [q, setQ] = useState("");

  const classmates = useQuery({
    queryKey: ["classmates"],
    queryFn: listClassmates,
  });
  const threads = useQuery({
    queryKey: ["threads"],
    queryFn: listChatThreads,
    refetchInterval: 5000,
  });

  const request = useMutation({
    mutationFn: (userId: string) => requestChat(userId),
    onSuccess: (thread) => {
      toast.success("Chat request sent");
      client.invalidateQueries({ queryKey: ["classmates"] });
      client.invalidateQueries({ queryKey: ["threads"] });
      navigate(`/app/messages/${thread._id}`);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const accept = useMutation({
    mutationFn: (threadId: string) => acceptChatRequest(threadId),
    onSuccess: (thread) => {
      toast.success("Chat accepted — 20 minutes start on first message");
      client.invalidateQueries({ queryKey: ["classmates"] });
      client.invalidateQueries({ queryKey: ["threads"] });
      navigate(`/app/messages/${thread._id}`);
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const decline = useMutation({
    mutationFn: (threadId: string) => declineChatRequest(threadId),
    onSuccess: () => {
      toast.message("Request declined");
      client.invalidateQueries({ queryKey: ["classmates"] });
      client.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const incoming = useMemo(
    () =>
      (threads.data ?? []).filter(
        (thread) => thread.status === "pending" && !thread.isRequester,
      ),
    [threads.data],
  );

  const chats = useMemo(
    () =>
      (threads.data ?? []).filter((thread) =>
        ["accepted", "expired", "pending"].includes(thread.status),
      ),
    [threads.data],
  );

  const filteredClassmates = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return classmates.data ?? [];
    return (classmates.data ?? []).filter((mate) =>
      [mate.name, mate.matricNumber, mate.academicLevel]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle)),
    );
  }, [classmates.data, q]);

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "classmates", label: "Classmates", count: classmates.data?.length },
    { id: "requests", label: "Requests", count: incoming.length },
    { id: "chats", label: "Chats", count: chats.length },
  ];

  return (
    <DashPage>
      <PageHeader
        title="Messages"
        subtitle="Browse classmates in your level, send a request, then chat for 20 minutes after the first message."
      />

      <div className="flex gap-1 overflow-x-auto rounded-full border border-black/5 bg-white/70 p-1 dark:border-white/10 dark:bg-card/80">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm",
              tab === item.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px]",
                  tab === item.id
                    ? "bg-white/20"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === "classmates" ? (
        <div className="space-y-3">
          <DashCard className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search classmates by name or matric"
              className="rounded-full border-black/5 bg-transparent pl-9 dark:border-white/10"
            />
          </DashCard>

          {classmates.isError ? (
            <p className="text-sm text-destructive">
              {queryError(classmates.error)}
            </p>
          ) : null}

          <DashCard>
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Class collaboration</h2>
                <p className="text-xs text-muted-foreground">
                  Same-level classmates · request before chatting
                </p>
              </div>
            </div>
            {filteredClassmates.map((mate) => (
              <ClassmateRow
                key={mate._id}
                mate={mate}
                requesting={request.isPending}
                onRequest={(id) => request.mutate(id)}
              />
            ))}
            {classmates.isSuccess && filteredClassmates.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <UserRound className="size-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  {q
                    ? "No classmates match that search."
                    : "No classmates found for your academic level yet."}
                </p>
              </div>
            ) : null}
          </DashCard>
        </div>
      ) : null}

      {tab === "requests" ? (
        <div className="grid gap-3">
          {incoming.map((thread) => (
            <RequestCard
              key={thread._id}
              thread={thread}
              busy={accept.isPending || decline.isPending}
              onAccept={(id) => accept.mutate(id)}
              onDecline={(id) => decline.mutate(id)}
            />
          ))}
          {incoming.length === 0 ? (
            <DashCard>
              <p className="py-8 text-center text-sm text-muted-foreground">
                No pending chat requests.
              </p>
            </DashCard>
          ) : null}
        </div>
      ) : null}

      {tab === "chats" ? (
        <div className="grid gap-3">
          {chats.map((thread) => (
            <Link key={thread._id} to={`/app/messages/${thread._id}`}>
              <DashCard className="flex items-start gap-3 hover:bg-white/90 dark:hover:bg-white/5">
                <Avatar className="size-11 rounded-2xl">
                  <AvatarImage
                    src={thread.peer?.image || undefined}
                    className="object-cover"
                  />
                  <AvatarFallback className="rounded-2xl bg-primary/10 text-primary">
                    {initials(thread.peer?.name || thread.title)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold">
                      {thread.peer?.name || thread.title || "Direct message"}
                    </p>
                    <StatusPill tone={statusTone(thread.status)}>
                      {thread.status}
                    </StatusPill>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {thread.lastMessage ||
                      (thread.status === "pending"
                        ? "Waiting for acceptance"
                        : "No messages yet")}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    {thread.status === "accepted" ? (
                      <>
                        <Clock3 className="size-3" />
                        {thread.remainingSeconds ?? 0}s left
                      </>
                    ) : (
                      formatWhen(thread.lastMessageAt || thread.updatedAt)
                    )}
                  </p>
                </div>
              </DashCard>
            </Link>
          ))}
          {chats.length === 0 ? (
            <DashCard>
              <p className="py-8 text-center text-sm text-muted-foreground">
                No conversations yet. Request a chat from Classmates.
              </p>
            </DashCard>
          ) : null}
        </div>
      ) : null}
    </DashPage>
  );
}
