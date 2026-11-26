import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  acceptChatRequest,
  declineChatRequest,
  getChatThread,
  listChatMessages,
  reportChat,
  requestChat,
  sendChatMessage,
} from "@/lib/api";
import { useUploadThing } from "@/lib/uploadthing";
import { queryError } from "@/components/laps/format";
import type { ChatMessageKind } from "@/types";
import { formatCountdown } from "./message-utils";
import { uploadChatAttachment } from "./MessageThreadComposer";

export function useMessageThread(threadId: string) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [body, setBody] = useState("");
  const [reason, setReason] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(
    null,
  );
  const [remaining, setRemaining] = useState(0);
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const thread = useQuery({
    queryKey: ["thread", threadId],
    queryFn: () => getChatThread(threadId),
    enabled: Boolean(threadId),
    refetchInterval: 4000,
  });

  const messages = useQuery({
    queryKey: ["messages", threadId],
    queryFn: () => listChatMessages(threadId),
    enabled: Boolean(threadId),
    refetchInterval: 3000,
  });

  const uploadHeaders = async () => {
    const current = await authClient.getSession();
    return {
      Authorization: `Bearer ${current.data?.session.token}`,
    };
  };

  const { startUpload: startImageUpload, isUploading: uploadingImage } =
    useUploadThing("imageUploader", {
      headers: uploadHeaders,
      onUploadError: (error) => {
        void toast.error(error.message);
      },
    });
  const { startUpload: startPdfUpload, isUploading: uploadingPdf } =
    useUploadThing("pdfUploader", {
      headers: uploadHeaders,
      onUploadError: (error) => {
        void toast.error(error.message);
      },
    });
  const { startUpload: startAudioUpload, isUploading: uploadingAudio } =
    useUploadThing("chatAudioUploader", {
      headers: uploadHeaders,
      onUploadError: (error) => {
        void toast.error(error.message);
      },
    });

  const timerStarted = Boolean(
    thread.data?.timerStarted ?? thread.data?.expiresAt,
  );

  useEffect(() => {
    setRemaining(thread.data?.remainingSeconds ?? 0);
  }, [thread.data?.remainingSeconds, thread.data?.status, timerStarted]);

  useEffect(() => {
    if (thread.data?.status !== "accepted" || !timerStarted) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [thread.data?.status, thread.data?._id, timerStarted]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data?.length]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  const send = useMutation({
    mutationFn: (payload: {
      body?: string;
      kind?: ChatMessageKind;
      attachmentUrl?: string;
      attachmentName?: string;
      mimeType?: string;
    }) => sendChatMessage(threadId, payload),
    onSuccess: () => {
      setBody("");
      client.invalidateQueries({ queryKey: ["messages", threadId] });
      client.invalidateQueries({ queryKey: ["thread", threadId] });
      client.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const accept = useMutation({
    mutationFn: () => acceptChatRequest(threadId),
    onSuccess: () => {
      toast.success("Chat accepted — timer starts on first message");
      client.invalidateQueries({ queryKey: ["thread", threadId] });
      client.invalidateQueries({ queryKey: ["threads"] });
      client.invalidateQueries({ queryKey: ["classmates"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const decline = useMutation({
    mutationFn: () => declineChatRequest(threadId),
    onSuccess: () => {
      toast.message("Request declined");
      client.invalidateQueries({ queryKey: ["thread", threadId] });
      client.invalidateQueries({ queryKey: ["threads"] });
      client.invalidateQueries({ queryKey: ["classmates"] });
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const reopen = useMutation({
    mutationFn: (peerId: string) => requestChat(peerId),
    onSuccess: (next) => {
      toast.success("Chat reopened — send a message to start the timer");
      client.invalidateQueries({ queryKey: ["threads"] });
      client.invalidateQueries({ queryKey: ["classmates"] });
      if (next._id !== threadId) {
        navigate(`/app/messages/${next._id}`, { replace: true });
      } else {
        client.invalidateQueries({ queryKey: ["thread", threadId] });
        client.invalidateQueries({ queryKey: ["messages", threadId] });
      }
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const report = useMutation({
    mutationFn: (reportedUserId: string) =>
      reportChat({ reportedUserId, reason, threadId }),
    onSuccess: () => {
      setReason("");
      setReportOpen(false);
      toast.success("Report sent to moderators");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const peer = thread.data?.peer;
  const expired =
    thread.data?.status === "expired" ||
    (thread.data?.status === "accepted" && timerStarted && remaining <= 0);
  const canChat = thread.data?.status === "accepted" && !expired;
  const awaitingThem =
    thread.data?.status === "pending" && thread.data?.isRequester;
  const awaitingMe =
    thread.data?.status === "pending" && !thread.data?.isRequester;
  const busy =
    send.isPending ||
    uploadingImage ||
    uploadingPdf ||
    uploadingAudio ||
    recording;

  const statusLabel = useMemo(() => {
    if (!thread.data) return "";
    if (thread.data.status === "accepted") {
      if (!timerStarted) return "Ready";
      return remaining > 0
        ? `${formatCountdown(remaining)} left`
        : "Time expired";
    }
    return thread.data.status;
  }, [thread.data, remaining, timerStarted]);

  const postAttachment = (
    kind: Exclude<ChatMessageKind, "text">,
    file: File,
    uploader: (
      files: File[],
    ) => Promise<{ ufsUrl?: string; url?: string }[] | undefined>,
  ) =>
    uploadChatAttachment(
      kind,
      file,
      uploader,
      (payload) => send.mutate(payload),
      () => toast.error("Videos are not allowed"),
      () => toast.error("Upload failed"),
    );

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, {
          type: blob.type,
        });
        await postAttachment("audio", file, startAudioUpload);
        setRecording(false);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      toast.error("Microphone permission is required for voice notes");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
  };

  return {
    thread,
    messages,
    peer,
    expired,
    canChat,
    awaitingThem,
    awaitingMe,
    busy,
    statusLabel,
    timerStarted,
    body,
    setBody,
    reason,
    setReason,
    reportOpen,
    setReportOpen,
    preview,
    setPreview,
    bottomRef,
    accept,
    decline,
    reopen,
    report,
    send,
    postAttachment,
    startImageUpload,
    startPdfUpload,
    startRecording,
    stopRecording,
    recording,
  };
}