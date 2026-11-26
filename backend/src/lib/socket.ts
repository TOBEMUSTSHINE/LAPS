import { Server as SocketIOServer, type Socket } from "socket.io";
import type { Server as HttpServer } from "http";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth";
import { isStaffRole } from "./roles";

let io: SocketIOServer;

type SocketUser = {
  id: string;
  role: string;
};

async function resolveSocketUser(socket: Socket): Promise<SocketUser | null> {
  try {
    const headers = fromNodeHeaders({
      cookie: socket.handshake.headers.cookie,
      authorization: socket.handshake.headers.authorization,
      origin: socket.handshake.headers.origin,
      host: socket.handshake.headers.host,
    });
    const session = await auth.api.getSession({ headers });
    if (session?.user?.id) {
      return {
        id: String(session.user.id),
        role: String((session.user as { role?: string }).role || "student"),
      };
    }
  } catch (error) {
    console.error("Socket auth failed:", error);
  }

  const authToken =
    typeof socket.handshake.auth?.token === "string"
      ? socket.handshake.auth.token
      : "";
  if (authToken) {
    try {
      const headers = fromNodeHeaders({
        authorization: `Bearer ${authToken}`,
        cookie: `better-auth.session_token=${authToken}`,
      });
      const session = await auth.api.getSession({ headers });
      if (session?.user?.id) {
        return {
          id: String(session.user.id),
          role: String((session.user as { role?: string }).role || "student"),
        };
      }
    } catch {
      /* ignore */
    }
  }

  return null;
}

function roleRoomFor(role: string) {
  if (role === "admin" || role === "superadmin") return "admin_room";
  if (isStaffRole(role)) return "staff_room";
  return "student_room";
}

function safeCompetitionId(raw: unknown) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

function safeDisplayCode(raw: unknown) {
  if (typeof raw !== "string") return "";
  return String(raw).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
}

export const initSocket = (server: HttpServer) => {
  const origins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  io = new SocketIOServer(server, {
    cors: {
      origin: origins.length === 1 ? origins[0] : origins,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const user = await resolveSocketUser(socket);
    // Guests allowed only for public quiz display boards (restricted handlers below).
    (socket.data as { user?: SocketUser | null; guest?: boolean }).user = user;
    (socket.data as { guest?: boolean }).guest = !user;
    return next();
  });

  io.on("connection", (socket) => {
    const user = (socket.data as { user?: SocketUser | null }).user;

    if (user) {
      socket.join(`user_${user.id}`);
      socket.join(roleRoomFor(user.role));
    }

    socket.on("join_role_room", () => {
      if (!user) return;
      // Ignore client-supplied role — re-assert from authenticated session.
      socket.join(roleRoomFor(user.role));
    });

    socket.on("notify_user_created", () => {
      if (!user || !isStaffRole(user.role)) return;
      socket.emit("notify_user_created");
    });

    socket.on(
      "quiz:join_competition",
      (payload: { competitionId?: string } | string) => {
        if (!user) return; // authenticated participants / staff only
        const competitionId = safeCompetitionId(
          typeof payload === "string" ? payload : payload?.competitionId,
        );
        if (!competitionId) return;
        socket.join(`quiz_competition_${competitionId}`);
        socket.emit("quiz:joined_room", { competitionId });
      },
    );

    socket.on("quiz:leave_competition", (competitionId: string) => {
      if (!user) return;
      const safe = safeCompetitionId(competitionId);
      if (!safe) return;
      socket.leave(`quiz_competition_${safe}`);
    });

    // Public display boards — guests OK, code sanitized
    socket.on("quiz:join_display", (code: string) => {
      const safe = safeDisplayCode(code);
      if (!safe) return;
      socket.join(`quiz_display_${safe}`);
      socket.emit("quiz:joined_display", { code: safe });
    });

    socket.on("quiz:leave_display", (code: string) => {
      const safe = safeDisplayCode(code);
      if (!safe) return;
      socket.leave(`quiz_display_${safe}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
