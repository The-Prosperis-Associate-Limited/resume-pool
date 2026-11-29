"use client";

import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "./authService";
import { ENV } from "./utils";

let socket: Socket | null = null;

export const getSocket = function (): Socket | null {
  const token = getAccessToken();

  if (!token) return null;

  if (socket?.connected) return socket;

  if (socket) {
    socket.auth = { token };
    socket.connect();
    return socket;
  }

  socket = io(ENV.API_URL.replace(/\/api\/?$/, ""), {
    transports: ["websocket"],
    auth: { token },
    reconnectionAttempts: 5,
  });

  return socket;
};
