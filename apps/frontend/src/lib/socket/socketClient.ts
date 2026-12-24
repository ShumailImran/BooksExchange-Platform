import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../stores/authStore";
import type { PopulatedChatMessage } from "../api/chat";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:4000");

let socket: Socket | null = null;
let activeConversationRoom: string | null = null;

/**
 * Returns the singleton Socket.io client instance.
 * Instantiated only on the client side.
 */
export function getSocket(): Socket | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
      auth: (cb) => {
        const token = useAuthStore.getState().token;
        cb({ token: token || undefined });
      },
    });

    socket.on("connect", () => {
      console.log("[SocketClient] Connected with id:", socket?.id);
      // Automatically re-join the active conversation room if we reconnected
      if (activeConversationRoom) {
        socket?.emit("join_conversation", activeConversationRoom);
      }
    });

    socket.on("connect_error", (err) => {
      console.warn("[SocketClient] Connection error:", err.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("[SocketClient] Disconnected:", reason);
    });
  }

  return socket;
}

/**
 * Ensures the socket is connected using the current authentication state.
 */
export function connectSocket(token?: string): Socket | null {
  const s = getSocket();
  if (!s) return null;

  const authToken = token || useAuthStore.getState().token;
  if (authToken) {
    s.auth = { token: authToken };
  }

  if (!s.connected) {
    s.connect();
  }

  return s;
}

/**
 * Disconnects the socket connection cleanly.
 */
export function disconnectSocket(): void {
  if (socket) {
    activeConversationRoom = null;
    socket.disconnect();
  }
}

/**
 * Joins a specific conversation socket room for real-time messaging.
 */
export function joinConversation(conversationId: string): void {
  activeConversationRoom = conversationId;
  const s = getSocket();
  if (!s) return;

  if (s.connected) {
    s.emit("join_conversation", conversationId);
  } else {
    // Connect if not yet connected
    connectSocket();
  }
}

/**
 * Leaves a conversation socket room.
 */
export function leaveConversation(conversationId: string): void {
  if (activeConversationRoom === conversationId) {
    activeConversationRoom = null;
  }
  const s = getSocket();
  if (s && s.connected) {
    s.emit("leave_conversation", conversationId);
  }
}

/**
 * Subscribes to new messages across the socket with an automatic cleanup callback.
 */
export function subscribeToMessages(handler: (message: PopulatedChatMessage) => void): () => void {
  const s = getSocket();
  if (!s) return () => {};

  s.on("new_message", handler);
  return () => {
    s.off("new_message", handler);
  };
}
