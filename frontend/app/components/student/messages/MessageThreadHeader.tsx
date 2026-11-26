import { Link } from "react-router";
import { Check, ChevronLeft, Clock3, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials } from "./message-utils";

type Peer = {
  _id?: string;
  name?: string | null;
  image?: string | null;
  academicLevel?: string | null;
};

export function MessageThreadHeader({
  peer,
  statusLabel,
  showTimerIcon,
  canChat,
  timerStarted,
  awaitingMe,
  awaitingThem,
  onAccept,
  onDecline,
  acceptPending,
  declinePending,
}: {
  peer?: Peer | null;
  statusLabel: string;
  showTimerIcon: boolean;
  canChat: boolean;
  timerStarted: boolean;
  awaitingMe: boolean;
  awaitingThem: boolean;
  onAccept: () => void;
  onDecline: () => void;
  acceptPending: boolean;
  declinePending: boolean;
}) {
  return (
    <>
      <div className="flex shrink-0 items-center gap-1 border-b border-black/5 bg-[#f0f2f5] px-1 py-0.5 dark:border-white/10 dark:bg-[#202c33]">
        <Link
          to="/app/messages"
          aria-label="Back to messages"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-primary transition hover:bg-black/5 dark:hover:bg-white/10"
        >
          <ChevronLeft className="size-4" strokeWidth={2.25} />
        </Link>
        <Avatar className="size-7 shrink-0">
          <AvatarImage src={peer?.image || undefined} className="object-cover" />
          <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
            {initials(peer?.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[12px] font-semibold">
            {peer?.name || "Conversation"}
          </p>
          <p className="truncate text-[10px] text-muted-foreground">
            {canChat && !timerStarted
              ? "Timer starts on first message"
              : peer?.academicLevel || "Classmate"}
          </p>
        </div>
        <Badge
          variant="secondary"
          className="inline-flex max-w-28 items-center gap-1 truncate rounded-full px-1.5 py-0 text-[9px] capitalize"
        >
          {showTimerIcon ? <Clock3 className="size-2.5 shrink-0" /> : null}
          <span className="truncate">{statusLabel}</span>
        </Badge>
      </div>

      {awaitingMe ? (
        <div className="shrink-0 border-b border-black/5 bg-amber-50 px-3 py-2 dark:border-white/10 dark:bg-amber-500/10">
          <p className="text-xs text-foreground">
            {peer?.name || "A classmate"} requested a chat. Accept to open a
            20-minute window.
          </p>
          <div className="mt-1.5 flex gap-2">
            <Button
              size="sm"
              className="h-7 rounded-full"
              disabled={acceptPending}
              onClick={onAccept}
            >
              <Check className="mr-1 size-3.5" />
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 rounded-full"
              disabled={declinePending}
              onClick={onDecline}
            >
              <X className="mr-1 size-3.5" />
              Decline
            </Button>
          </div>
        </div>
      ) : null}

      {awaitingThem ? (
        <div className="shrink-0 border-b border-black/5 bg-white/70 px-3 py-1.5 text-xs text-muted-foreground dark:border-white/10 dark:bg-card/80">
          Waiting for {peer?.name || "your classmate"} to accept.
        </div>
      ) : null}
    </>
  );
}