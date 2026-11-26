import { io } from "socket.io-client";

function resolveSocketUrl() {
  if (import.meta.env.VITE_SOCKET_URL) {
    return String(import.meta.env.VITE_SOCKET_URL).replace(/\/$/, "");
  }
  const api = String(import.meta.env.VITE_API_URL || "http://localhost:5000/api");
  return api.replace(/\/api\/?$/, "") || "http://localhost:5000";
}

const SOCKET_URL = resolveSocketUrl();

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
});
