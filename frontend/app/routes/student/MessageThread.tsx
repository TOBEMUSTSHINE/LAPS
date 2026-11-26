import { useParams } from "react-router";
import { authClient } from "@/lib/auth-client";
import { queryError } from "@/components/laps/format";
import { MessageBubble } from "@/components/student/messages/MessageBubble";
import { ChatThreadStyles } from "@/components/student/messages/ChatThreadStyles";
import { MessageImageLightbox } from "@/components/student/messages/MessageImageLightbox";
import { MessageReportDialog } from "@/components/student/messages/MessageReportDialog";
import { MessageThreadHeader } from "@/components/student/messages/MessageThreadHeader";
import { MessageThreadComposer } from "@/components/student/messages/MessageThreadComposer";
import { useMessageThread } from "@/components/student/messages/useMessageThread";

export function meta() {
  return [{ title: "Conversation · LAPS" }];
}

export default function MessageThread() {
  const { threadId = "" } = useParams();
  const { data: session } = authClient.useSession();
  const chat = useMessageThread(threadId);

  const showTimerIcon =
    chat.thread.data?.status === "accepted" && !chat.expired;

  return (
    <>
      <div className="h-[calc(100svh-9rem)]" aria-hidden />
      <div className="chat-shell-fixed pointer-events-none fixed inset-x-0 z-20 flex justify-center px-[0.75%]">
        <div className="chat-shell pointer-events-auto relative flex h-full w-[98.5%] min-w-0 max-w-3xl flex-col overflow-hidden rounded-3xl border border-black/[0.07] bg-[#e5ddd5] shadow-[0_18px_40px_-28px_rgba(15,23,42,0.5)] dark:border-white/10 dark:bg-[#0b141a]">
          <MessageThreadHeader
            peer={chat.peer}
            statusLabel={chat.statusLabel}
            showTimerIcon={showTimerIcon}
            canChat={Boolean(chat.canChat)}
            timerStarted={Boolean(
              chat.thread.data?.timerStarted ?? chat.thread.data?.expiresAt,
            )}
            awaitingMe={Boolean(chat.awaitingMe)}
            awaitingThem={Boolean(chat.awaitingThem)}
            onAccept={() => chat.accept.mutate()}
            onDecline={() => chat.decline.mutate()}
            acceptPending={chat.accept.isPending}
            declinePending={chat.decline.isPending}
          />

          <div className="chat-wallpaper relative min-h-0 flex-1 overflow-y-auto">
            <div className="relative z-1 space-y-1.5 px-2 py-2.5 sm:px-3">
              {chat.messages.isError && (
                <p className="text-sm text-destructive">
                  {queryError(chat.messages.error)}
                </p>
              )}
              {(chat.messages.data ?? []).map((message) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  mine={message.sender === session?.user.id}
                  onImageOpen={(src, alt) => chat.setPreview({ src, alt })}
                />
              ))}
              <div ref={chat.bottomRef} />
            </div>
          </div>

          <MessageThreadComposer
            canChat={Boolean(chat.canChat)}
            expired={Boolean(chat.expired)}
            awaitingThem={Boolean(chat.awaitingThem)}
            awaitingMe={Boolean(chat.awaitingMe)}
            peerId={chat.peer?._id}
            body={chat.body}
            onBodyChange={chat.setBody}
            onSendText={() => {
              if (chat.body.trim())
                chat.send.mutate({ body: chat.body.trim(), kind: "text" });
            }}
            busy={chat.busy}
            recording={chat.recording}
            onToggleRecording={() =>
              chat.recording ? chat.stopRecording() : void chat.startRecording()
            }
            onImageSelect={(file) =>
              void chat.postAttachment("image", file, chat.startImageUpload)
            }
            onPdfSelect={(file) =>
              void chat.postAttachment("pdf", file, chat.startPdfUpload)
            }
            onReport={() => chat.setReportOpen(true)}
            onReopen={() => chat.peer?._id && chat.reopen.mutate(chat.peer._id)}
            reopenPending={chat.reopen.isPending}
          />

          <MessageReportDialog
            open={chat.reportOpen}
            onOpenChange={chat.setReportOpen}
            peerName={chat.peer?.name}
            reason={chat.reason}
            onReasonChange={chat.setReason}
            onSubmit={() => {
              if (chat.peer?._id && chat.reason.trim())
                chat.report.mutate(chat.peer._id);
            }}
            pending={chat.report.isPending}
            canSubmit={Boolean(chat.peer?._id && chat.reason.trim())}
          />

          {chat.preview ? (
            <MessageImageLightbox
              preview={chat.preview}
              onClose={() => chat.setPreview(null)}
            />
          ) : null}

          <ChatThreadStyles />
        </div>
      </div>
    </>
  );
}