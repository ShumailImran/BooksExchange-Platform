import http from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";
import { Conversation } from "../models/Conversation";

// Parse allowed origins from environment
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return true;
  const clean = origin.replace(/\/$/, "");
  return allowedOrigins.includes(clean) || allowedOrigins.includes(origin);
};

export let io: Server;

export function initSocket(httpServer: http.Server): Server {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
          callback(null, true);
        } else {
          callback(new Error("CORS blocked by Socket.io"));
        }
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  // Socket.io Authentication Middleware
  io.use((socket: Socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization
        ? socket.handshake.headers.authorization.replace(/^Bearer\s+/i, "")
        : undefined);

    if (token) {
      try {
        const decoded = jwt.verify(token, ENV.JWT_SECRET) as { userId: string; role: string };
        (socket as any).userId = decoded.userId;
        (socket as any).userRole = decoded.role;
      } catch {
        // Invalid token — leave socket.userId undefined
      }
    }
    next();
  });

  io.on("connection", (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id} (user: ${(socket as any).userId || "anonymous"})`);

    socket.on("join_conversation", async (conversationId: string) => {
      try {
        const userId = (socket as any).userId;
        if (!userId || !conversationId) {
          console.warn(`[Socket Security] Unauthorized attempt to join conversation ${conversationId}`);
          return;
        }

        // Membership authorization check: verify user is actually a participant
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !conversation.participants.some((p) => p.toString() === userId)) {
          console.warn(`[Socket Security] User ${userId} is not a participant in conversation ${conversationId}`);
          return;
        }

        socket.join(conversationId);
      } catch (err) {
        console.error("[Socket join_conversation error]", err);
      }
    });

    socket.on("leave_conversation", (conversationId: string) => {
      socket.leave(conversationId);
    });

    socket.on("send_message", (payload: { conversationId: string; text: string; senderId: string }) => {
      io.to(payload.conversationId).emit("new_message", payload);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}
