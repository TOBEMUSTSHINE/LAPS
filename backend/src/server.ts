import "dotenv/config";

import express, {
  type Application,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { createServer } from "http";

import { connectDB } from "./config/db";
import { auth } from "./lib/auth";
import userRouter from "./routes/user";
import activityLogRouter from "./routes/activity";
import notificationRouter from "./routes/notification";
import { getIO, initSocket } from "./lib/socket";
import { uploadRouter } from "./lib/uploadthing";
import { createRouteHandler } from "uploadthing/express";
import uploadthingRouter from "./routes/uploadthing";
import duesRouter from "./routes/dues";
import settingsRouter from "./routes/settings";
import resourcesRouter from "./routes/resources";
import aiStudyRouter from "./routes/aiStudy";
import electionsRouter from "./routes/elections";
import eventsRouter from "./routes/events";
import articlesRouter from "./routes/articles";
import superadminRouter from "./routes/superadmin";
import chatRouter from "./routes/chat";
import sponsorshipRouter from "./routes/sponsorship";
import complaintsRouter from "./routes/complaints";
import quizzesRouter from "./routes/quizzes";
import sessionsRouter from "./routes/sessions";
import publicRouter from "./routes/public";
import { rateLimit } from "./middleware/rateLimit";

const app: Application = express();
const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);
const isProd = process.env.NODE_ENV === "production";

const frontendOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  keyPrefix: "auth",
});
const authSignInLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 40,
  keyPrefix: "auth-signin",
});
const authSignUpLimiter = rateLimit({
  windowMs: 60 * 60_000,
  max: 10,
  keyPrefix: "auth-signup",
});
const uploadLimiter = rateLimit({
  windowMs: 60_000,
  max: 25,
  keyPrefix: "uploadthing",
});

initSocket(httpServer);
app.set("io", getIO());

if (process.env.TRUST_PROXY === "1" || isProd) {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (frontendOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    // Required so the SPA can read Better Auth's bearer token header
    // after cross-origin sign-in (iOS WebKit blocks third-party cookies).
    exposedHeaders: ["set-auth-token"],
  }),
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
    hsts: isProd
      ? { maxAge: 15552000, includeSubDomains: true, preload: false }
      : false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    frameguard: { action: "deny" },
    noSniff: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: true, limit: "256kb" }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "laps-api" });
});

app.all(
  "/api/auth/*splat",
  authLimiter,
  (req, res, next) => {
    const path = req.path.toLowerCase();
    if (path.includes("sign-in")) return authSignInLimiter(req, res, next);
    if (path.includes("sign-up")) return authSignUpLimiter(req, res, next);
    return next();
  },
  toNodeHandler(auth),
);

app.get("/api/me", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  return res.json(session);
});

app.use("/api/public", publicRouter);
app.use("/api/users", userRouter);
app.use("/api/activity-logs", activityLogRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/dues", duesRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/resources", resourcesRouter);
app.use("/api/ai-study", aiStudyRouter);
app.use("/api/elections", electionsRouter);
app.use("/api/events", eventsRouter);
app.use("/api/articles", articlesRouter);
app.use("/api/superadmin", superadminRouter);
app.use("/api/chat", chatRouter);
app.use("/api/sponsorship", sponsorshipRouter);
app.use("/api/complaints", complaintsRouter);
app.use("/api/quizzes", quizzesRouter);
app.use("/api/sessions", sessionsRouter);
app.use(
  "/api/uploadthing",
  uploadLimiter,
  createRouteHandler({ router: uploadRouter }),
);
app.use("/api/uploadthing/delete", uploadthingRouter);

// 404 for unknown API routes
app.use((req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next();
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ message: "Not found" });
  }
  return res.status(404).json({ message: "Not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const statusFromRes = res.statusCode !== 200 ? res.statusCode : 500;
  const status =
    typeof err === "object" &&
    err &&
    "status" in err &&
    typeof (err as { status?: unknown }).status === "number"
      ? (err as { status: number }).status
      : statusFromRes;

  if (!isProd) {
    console.error(err);
  } else {
    console.error(
      typeof err === "object" && err && "message" in err
        ? (err as { message: string }).message
        : "Server error",
    );
  }

  const clientMessage =
    !isProd &&
    typeof err === "object" &&
    err &&
    "message" in err &&
    typeof (err as { message?: unknown }).message === "string"
      ? (err as { message: string }).message
      : status === 429
        ? "Too many requests. Please slow down and try again."
        : status === 403
          ? "Forbidden"
          : status === 401
            ? "Unauthorized"
            : "Server error";

  res.status(status >= 400 ? status : 500).json({
    message: clientMessage,
    ...(!isProd &&
    typeof err === "object" &&
    err &&
    "stack" in err
      ? { stack: (err as { stack?: string }).stack }
      : {}),
  });
});

httpServer.listen(PORT, () => {
  console.log(
    `Server + Socket.IO running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
  if (!process.env.UPLOADTHING_TOKEN) {
    console.warn("UPLOADTHING_TOKEN is missing — file uploads will fail");
  } else {
    console.log("UploadThing token loaded");
  }
});

connectDB()
  .then(async () => {
    const { startElapsedEventsPurge } = await import("./controllers/events");
    const { startAiStudyWorker } = await import("./lib/processAiStudy");
    startElapsedEventsPurge(30_000);
    startAiStudyWorker();
  })
  .catch((error) => {
    console.error(
      `Failed to connect to the database: ${(error as Error).message}`,
    );
    console.error(
      "If this is MongoDB Atlas, add your current IP under Network Access → IP Access List.",
    );
    process.exit(1);
  });
