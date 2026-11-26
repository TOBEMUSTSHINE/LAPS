import { FileText } from "lucide-react";
import type { ChatMessage } from "@/types";
import { cn } from "@/lib/utils";
import { bubbleTime } from "./message-utils";

export function MessageBubble({
  message,
  mine,
  onImageOpen,
}: {
  message: ChatMessage;
  mine: boolean;
  onImageOpen?: (src: string, alt: string) => void;
}) {
  const kind = message.kind || "text";
  const isMedia = kind === "image" || kind === "audio";

  return (
    <div
      className={cn(
        "chat-bubble w-fit max-w-[78%] rounded-2xl text-[13.5px] leading-snug shadow-sm",
        mine
          ? "ml-auto rounded-br-md bg-primary text-primary-foreground"
          : "rounded-bl-md bg-white dark:bg-white/10",
        isMedia ? "overflow-hidden p-1" : "px-3 py-2",
      )}
    >
      {kind === "text" ? (
        <p className="whitespace-pre-wrap wrap-break-word">{message.body}</p>
      ) : null}
      {kind === "image" && message.attachmentUrl ? (
        <button
          type="button"
          className="block w-fit overflow-hidden rounded-xl text-left transition active:scale-[0.98]"
          onClick={() =>
            onImageOpen?.(
              message.attachmentUrl!,
              message.attachmentName || "Photo",
            )
          }
        >
          <img
            src={message.attachmentUrl}
            alt={message.attachmentName || "Photo"}
            className="max-h-56 w-auto max-w-full rounded-xl object-cover"
          />
        </button>
      ) : null}
      {kind === "pdf" && message.attachmentUrl ? (
        <a
          href={message.attachmentUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium underline-offset-2 hover:underline",
            mine ? "text-primary-foreground" : "text-primary",
          )}
        >
          <FileText className="size-3.5" />
          {message.attachmentName || "PDF"}
        </a>
      ) : null}
      {kind === "audio" && message.attachmentUrl ? (
        <audio
          controls
          src={message.attachmentUrl}
          className="h-9 max-w-56"
        />
      ) : null}
      {message.body && kind !== "text" ? (
        <p className="mt-1 whitespace-pre-wrap wrap-break-word px-1.5 opacity-90">
          {message.body}
        </p>
      ) : null}
      <p
        className={cn(
          "mt-1 text-right text-[10px] leading-none",
          isMedia ? "px-1.5 pb-0.5" : "",
          mine ? "text-primary-foreground/65" : "text-muted-foreground",
        )}
      >
        {bubbleTime(message.createdAt)}
      </p>
    </div>
  );
}