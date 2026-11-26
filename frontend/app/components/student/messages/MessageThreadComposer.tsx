import { useRef } from "react";
import {
  Flag,
  ImagePlus,
  MessageCirclePlus,
  Mic,
  Paperclip,
  Send,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatMessageKind } from "@/types";
import { cn } from "@/lib/utils";
import { CHAT_ACTION_ICON } from "./message-utils";

export function MessageThreadComposer({
  canChat,
  expired,
  awaitingThem,
  awaitingMe,
  peerId,
  body,
  onBodyChange,
  onSendText,
  busy,
  recording,
  onToggleRecording,
  onImageSelect,
  onPdfSelect,
  onReport,
  onReopen,
  reopenPending,
}: {
  canChat: boolean;
  expired: boolean;
  awaitingThem: boolean;
  awaitingMe: boolean;
  peerId?: string;
  body: string;
  onBodyChange: (value: string) => void;
  onSendText: () => void;
  busy: boolean;
  recording: boolean;
  onToggleRecording: () => void;
  onImageSelect: (file: File) => void;
  onPdfSelect: (file: File) => void;
  onReport: () => void;
  onReopen: () => void;
  reopenPending: boolean;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="shrink-0 border-t border-black/5 bg-[#f0f2f5] px-1 py-1 dark:border-white/10 dark:bg-[#202c33]">
      {canChat ? (
        <form
          className="flex items-center gap-0.5"
          onSubmit={(event) => {
            event.preventDefault();
            onSendText();
          }}
        >
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onImageSelect(file);
            }}
          />
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onPdfSelect(file);
            }}
          />
          <button
            type="button"
            className={CHAT_ACTION_ICON}
            disabled={busy}
            aria-label="Photo"
            title="Photo"
            onClick={() => imageInputRef.current?.click()}
          >
            <ImagePlus className="size-4" />
          </button>
          <button
            type="button"
            className={CHAT_ACTION_ICON}
            disabled={busy}
            aria-label="PDF"
            title="PDF"
            onClick={() => pdfInputRef.current?.click()}
          >
            <Paperclip className="size-4" />
          </button>
          <button
            type="button"
            className={cn(
              CHAT_ACTION_ICON,
              recording && "bg-destructive/15 text-destructive",
            )}
            disabled={busy && !recording}
            aria-label={recording ? "Stop recording" : "Voice note"}
            title={recording ? "Stop" : "Voice"}
            onClick={onToggleRecording}
          >
            {recording ? (
              <Square className="size-3.5" />
            ) : (
              <Mic className="size-4" />
            )}
          </button>
          {peerId ? (
            <button
              type="button"
              className={CHAT_ACTION_ICON}
              aria-label="Report"
              title="Report"
              onClick={onReport}
            >
              <Flag className="size-4" />
            </button>
          ) : null}
          <Input
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            placeholder="Message"
            className="h-9 min-w-0 flex-1 rounded-full border-0 bg-white px-3 text-sm shadow-none focus-visible:ring-1 dark:bg-[#2a3942]"
            disabled={busy}
          />
          <Button
            type="submit"
            size="icon"
            disabled={busy || !body.trim()}
            className="size-9 shrink-0 rounded-full"
            aria-label="Send"
          >
            <Send className="size-3.5" />
          </Button>
        </form>
      ) : expired && peerId ? (
        <div className="flex items-center gap-2">
          <Button
            className="h-9 flex-1 rounded-full"
            disabled={reopenPending}
            onClick={onReopen}
          >
            <MessageCirclePlus className="size-4" />
            {reopenPending ? "Opening…" : "Chat again"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-9 shrink-0 rounded-full"
            onClick={onReport}
          >
            <Flag className="size-4" />
          </Button>
        </div>
      ) : awaitingThem || awaitingMe ? (
        <p className="px-2 py-2 text-center text-[11px] text-muted-foreground">
          Messaging unlocks after the request is accepted.
        </p>
      ) : peerId ? (
        <Button
          type="button"
          variant="outline"
          className="h-9 w-full rounded-full"
          onClick={onReport}
        >
          <Flag className="size-3.5" />
          Report
        </Button>
      ) : null}
    </div>
  );
}

export type MessageUploader = (
  files: File[],
) => Promise<{ ufsUrl?: string; url?: string }[] | undefined>;

export async function uploadChatAttachment(
  kind: Exclude<ChatMessageKind, "text">,
  file: File,
  uploader: MessageUploader,
  send: (payload: {
    kind: Exclude<ChatMessageKind, "text">;
    attachmentUrl: string;
    attachmentName: string;
    mimeType: string;
  }) => void,
  onVideoRejected: () => void,
  onUploadFailed: () => void,
) {
  if (file.type.startsWith("video/")) {
    onVideoRejected();
    return;
  }
  const uploaded = await uploader([file]);
  const item = uploaded?.[0];
  const url = item?.ufsUrl || item?.url;
  if (!url) {
    onUploadFailed();
    return;
  }
  send({
    kind,
    attachmentUrl: url,
    attachmentName: file.name,
    mimeType: file.type,
  });
}