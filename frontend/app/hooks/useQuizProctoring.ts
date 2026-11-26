import { useCallback, useEffect, useRef, useState } from "react";
import { reportQuizViolation } from "@/lib/api";

type ViolationType =
  | "tab_leave"
  | "window_blur"
  | "copy"
  | "paste"
  | "cut"
  | "context_menu"
  | "screenshot_attempt"
  | "fullscreen_exit"
  | "no_face"
  | "multiple_faces"
  | "face_away"
  | "webcam_lost"
  | "suspicious_movement"
  | "devtools"
  | "other";

type Options = {
  attemptId: string;
  enabled: boolean;
  /** When true, violations are recorded but not reported (e.g. submit confirm open). */
  paused?: boolean;
  requireWebcam: boolean;
  requireFullscreen: boolean;
  blockCopyPaste: boolean;
  onDisqualified: (reason?: string) => void;
  onWarning?: (message: string) => void;
};

/**
 * Client-side proctoring for online qualifiers.
 * Callbacks are held in refs so face/timer ticks never re-bind listeners
 * or restart the webcam (that was causing layout flicker).
 */
export function useQuizProctoring(options: Options) {
  const {
    attemptId,
    enabled,
    paused = false,
    requireWebcam,
    requireFullscreen,
    blockCopyPaste,
    onDisqualified,
    onWarning,
  } = options;

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [faceStatus, setFaceStatus] = useState<
    "unknown" | "ok" | "missing" | "multiple" | "away"
  >("unknown");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reporting = useRef(false);
  const lastFaceViolation = useRef(0);
  const motionBaseline = useRef<ImageData | null>(null);
  const armed = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const startedRef = useRef(false);

  const enabledRef = useRef(enabled);
  const pausedRef = useRef(paused);
  const attemptIdRef = useRef(attemptId);
  const blockCopyPasteRef = useRef(blockCopyPaste);
  const requireFullscreenRef = useRef(requireFullscreen);
  const onDisqualifiedRef = useRef(onDisqualified);
  const onWarningRef = useRef(onWarning);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    attemptIdRef.current = attemptId;
  }, [attemptId]);
  useEffect(() => {
    blockCopyPasteRef.current = blockCopyPaste;
  }, [blockCopyPaste]);
  useEffect(() => {
    requireFullscreenRef.current = requireFullscreen;
  }, [requireFullscreen]);
  useEffect(() => {
    onDisqualifiedRef.current = onDisqualified;
  }, [onDisqualified]);
  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  const setFaceStatusSafe = useCallback(
    (next: typeof faceStatus) => {
      setFaceStatus((prev) => (prev === next ? prev : next));
    },
    [],
  );

  const report = useCallback(async (type: ViolationType, detail?: string) => {
    if (!enabledRef.current || pausedRef.current || !attemptIdRef.current) {
      return;
    }
    if (reporting.current) return;
    reporting.current = true;
    try {
      const result = await reportQuizViolation(attemptIdRef.current, {
        type,
        detail,
      });
      if (result.disqualified) {
        onDisqualifiedRef.current(result.reason);
      } else if (result.warning) {
        onWarningRef.current?.(result.warning);
      }
    } catch {
      /* network blip — keep session; next violation will retry */
    } finally {
      reporting.current = false;
    }
  }, []);

  const startWebcam = useCallback(async () => {
    if (!requireWebcam || startedRef.current) return;
    startedRef.current = true;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = media;
      setStream(media);
      setWebcamError(null);
      if (videoRef.current) {
        videoRef.current.srcObject = media;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch {
      startedRef.current = false;
      setWebcamError("Webcam access is required for this proctored quiz.");
      await report("webcam_lost", "Could not access camera");
    }
  }, [report, requireWebcam]);

  const enterFullscreen = useCallback(async () => {
    if (!requireFullscreenRef.current) return;
    const node = document.documentElement;
    if (!document.fullscreenElement && node.requestFullscreen) {
      await node.requestFullscreen().catch(() => undefined);
    }
  }, []);

  // Attach listeners once per enabled session — never rebind on face/toast ticks.
  useEffect(() => {
    if (!enabled) {
      armed.current = false;
      startedRef.current = false;
      return;
    }

    armed.current = false;
    const armTimer = window.setTimeout(() => {
      armed.current = true;
    }, 2500);

    void startWebcam();
    void enterFullscreen();

    const onVisibility = () => {
      if (!armed.current || pausedRef.current) return;
      if (document.hidden) void report("tab_leave", "Tab hidden");
    };

    // Ignore transient blurs (toasts, dialog focus, browser chrome).
    let blurTimer: number | null = null;
    const onBlur = () => {
      if (!armed.current || pausedRef.current) return;
      if (blurTimer != null) window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        if (document.hidden) return;
        if (document.hasFocus()) return;
        if (pausedRef.current) return;
        void report("window_blur", "Window lost focus");
      }, 400);
    };

    const block = (type: ViolationType) => (event: Event) => {
      if (
        !blockCopyPasteRef.current &&
        ["copy", "paste", "cut", "context_menu"].includes(type)
      ) {
        return;
      }
      event.preventDefault();
      if (!armed.current || pausedRef.current) return;
      void report(type);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const combo =
        (event.metaKey || event.ctrlKey) &&
        ["c", "v", "x", "a", "p", "s", "u"].includes(key);
      const print = key === "printscreen";
      if (combo || print) {
        event.preventDefault();
        if (!armed.current || pausedRef.current) return;
        void report(
          print || key === "s" || key === "p" ? "screenshot_attempt" : "copy",
          `Blocked key ${key}`,
        );
      }
      if (
        event.key === "F12" ||
        ((event.ctrlKey || event.metaKey) && event.shiftKey && key === "i")
      ) {
        event.preventDefault();
        if (!armed.current || pausedRef.current) return;
        void report("devtools", "DevTools shortcut");
      }
    };

    const onFullscreen = () => {
      if (!requireFullscreenRef.current || !armed.current || pausedRef.current) {
        return;
      }
      if (!document.fullscreenElement) {
        void report("fullscreen_exit", "Left fullscreen");
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("copy", block("copy"));
    document.addEventListener("cut", block("cut"));
    document.addEventListener("paste", block("paste"));
    document.addEventListener("contextmenu", block("context_menu"));
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreen);

    return () => {
      window.clearTimeout(armTimer);
      if (blurTimer != null) window.clearTimeout(blurTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("copy", block("copy"));
      document.removeEventListener("cut", block("cut"));
      document.removeEventListener("paste", block("paste"));
      document.removeEventListener("contextmenu", block("context_menu"));
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [enabled, enterFullscreen, report, startWebcam]);

  useEffect(() => {
    if (!enabled || !requireWebcam || !stream) return;
    let cancelled = false;
    let detector: {
      detect: (
        source: HTMLVideoElement,
      ) => Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
    } | null = null;

    const setup = async () => {
      const FaceDetectorCtor = (window as any).FaceDetector;
      if (typeof FaceDetectorCtor === "function") {
        try {
          detector = new FaceDetectorCtor({
            fastMode: true,
            maxDetectedFaces: 3,
          });
        } catch {
          detector = null;
        }
      }
    };
    void setup();

    const tick = async () => {
      if (cancelled || pausedRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || video.readyState < 2) return;

      try {
        if (detector) {
          const faces = await detector.detect(video);
          if (faces.length === 0) {
            setFaceStatusSafe("missing");
            if (Date.now() - lastFaceViolation.current > 4000) {
              lastFaceViolation.current = Date.now();
              void report("no_face", "Face not detected");
            }
          } else if (faces.length > 1) {
            setFaceStatusSafe("multiple");
            if (Date.now() - lastFaceViolation.current > 4000) {
              lastFaceViolation.current = Date.now();
              void report("multiple_faces", `${faces.length} faces`);
            }
          } else {
            const box = faces[0].boundingBox;
            const cx = box.x + box.width / 2;
            const centered =
              cx > video.videoWidth * 0.25 && cx < video.videoWidth * 0.75;
            if (!centered) {
              setFaceStatusSafe("away");
              if (Date.now() - lastFaceViolation.current > 5000) {
                lastFaceViolation.current = Date.now();
                void report("face_away", "Face not centered on screen");
              }
            } else {
              setFaceStatusSafe("ok");
            }
          }
        } else if (canvas) {
          canvas.width = 64;
          canvas.height = 48;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(video, 0, 0, 64, 48);
          const frame = ctx.getImageData(0, 0, 64, 48);
          let brightness = 0;
          for (let i = 0; i < frame.data.length; i += 4) {
            brightness +=
              frame.data[i] + frame.data[i + 1] + frame.data[i + 2];
          }
          brightness /= frame.data.length * 0.75;
          if (brightness < 8) {
            setFaceStatusSafe("missing");
            if (Date.now() - lastFaceViolation.current > 5000) {
              lastFaceViolation.current = Date.now();
              void report("no_face", "Camera too dark / covered");
            }
          } else {
            setFaceStatusSafe("ok");
          }
          if (motionBaseline.current) {
            let diff = 0;
            for (let i = 0; i < frame.data.length; i += 4) {
              diff += Math.abs(frame.data[i] - motionBaseline.current.data[i]);
            }
            const avg = diff / (frame.data.length / 4);
            if (avg > 48) {
              if (Date.now() - lastFaceViolation.current > 6000) {
                lastFaceViolation.current = Date.now();
                void report(
                  "suspicious_movement",
                  `Motion score ${Math.round(avg)}`,
                );
              }
            }
          }
          motionBaseline.current = frame;
        }
      } catch {
        /* ignore detector blips */
      }
    };

    const interval = window.setInterval(() => {
      void tick();
    }, 1500);

    const trackEnded = () => {
      void report("webcam_lost", "Camera track ended");
    };
    stream
      .getVideoTracks()
      .forEach((track) => track.addEventListener("ended", trackEnded));

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      stream
        .getVideoTracks()
        .forEach((track) => track.removeEventListener("ended", trackEnded));
    };
  }, [enabled, report, requireWebcam, setFaceStatusSafe, stream]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, []);

  // Keep video element wired if it remounts.
  useEffect(() => {
    if (stream && videoRef.current && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream;
      void videoRef.current.play().catch(() => undefined);
    }
  }, [stream]);

  return {
    videoRef,
    canvasRef,
    stream,
    webcamError,
    faceStatus,
    startWebcam,
    enterFullscreen,
  };
}
