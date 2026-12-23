import { Server } from "socket.io";
import http from "http";
import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { getAllowedOrigins, isAllowedRequestOrigin } from "./cors.js";
import { verifyTokenOptions } from "./utils.js";
import User from "../model/user.model.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: getAllowedOrigins(),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
  },
  maxHttpBufferSize: 1e6,
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: false
  },
  pingInterval: 25000,
  pingTimeout: 20000,
  allowRequest: (req, callback) => {
    const protocol = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim()
      || (req.socket.encrypted ? "https" : "http");
    callback(null, isAllowedRequestOrigin(req.headers.origin, req.headers.host, protocol));
  }
});

const userSocketMap = {};
const typingAuthorizationCache = new Map();
const TYPING_AUTH_TTL_MS = 60 * 1000;

export function invalidateTypingAuth(userA, userB) {
  const idA = userA?.toString();
  const idB = userB?.toString();
  if (idA && idB) {
    typingAuthorizationCache.get(idA)?.delete(idB);
    typingAuthorizationCache.get(idB)?.delete(idA);
  }
}

const userRoom = (userId) => `user:${userId}`;

const logSocketError = (message, error) => {
  console.error(`${message}: ${error.message}`);
};

export function emitToUser(userId, event, payload) {
  io.to(userRoom(userId.toString())).emit(event, payload);
}

export function emitToUsers(userIds, event, payload) {
  const rooms = [...new Set(userIds.map((userId) => userRoom(userId.toString())))];
  if (rooms.length > 0) io.to(rooms).emit(event, payload);
}

export function emitToUserWithAck(userId, event, payload, timeoutMs = 5000, callback) {
  io.to(userRoom(userId.toString())).timeout(timeoutMs).emit(event, payload, callback);
}

async function getOnlineUserIds() {
  return Object.keys(userSocketMap);
}

async function emitOnlineUsers() {
  try {
    io.emit("getOnlineUsers", await getOnlineUserIds());
  } catch (error) {
    console.error(`Failed to emit online users: ${error.message}`);
  }
}

const parseCookies = (cookieHeader = "") => (
  cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .filter(Boolean)
    .reduce((cookies, cookie) => {
      const separatorIndex = cookie.indexOf("=");
      if (separatorIndex === -1) return cookies;

      const key = cookie.slice(0, separatorIndex).trim();
      const value = cookie.slice(separatorIndex + 1).trim();
      cookies[key] = decodeURIComponent(value);
      return cookies;
    }, {})
);

io.use(async (socket, next) => {
  try {
    const token = parseCookies(socket.handshake.headers.cookie).ChatAppToken;
    if (!token) return next(new Error("Unauthorized socket"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET, verifyTokenOptions);
    const user = await User.findById(decoded.userId).select("_id");

    if (!user) return next(new Error("Unauthorized socket"));

    socket.userId = decoded.userId;
    return next();
  } catch {
    return next(new Error("Unauthorized socket"));
  }
});

io.on("connection", async (socket) => {
  if (process.env.NODE_ENV !== "production") {
    console.log("A user connected", socket.id);
  }

  const userId = socket.userId?.toString();
  if (userId) {
    if (!userSocketMap[userId]) userSocketMap[userId] = new Set();
    userSocketMap[userId].add(socket.id);
    socket.join(userRoom(userId));
  }

  await emitOnlineUsers();

  const canSendTypingEvent = async (receiverId) => {
    if (typeof receiverId !== "string" || !mongoose.Types.ObjectId.isValid(receiverId) || receiverId === userId) return false;

    const userCache = typingAuthorizationCache.get(userId);
    const cachedUntil = userCache?.get(receiverId);
    if (cachedUntil && cachedUntil > Date.now()) return true;

    const areFriends = await User.exists({ _id: userId, friends: receiverId });
    if (!areFriends) return false;

    if (!typingAuthorizationCache.has(userId)) {
      typingAuthorizationCache.set(userId, new Map());
    }
    typingAuthorizationCache.get(userId).set(receiverId, Date.now() + TYPING_AUTH_TTL_MS);
    return true;
  };

  socket.on("typing", async ({ receiverId } = {}) => {
    try {
      if (await canSendTypingEvent(receiverId)) emitToUser(receiverId, "typing", { senderId: userId });
    } catch (error) {
      logSocketError("Failed to authorize typing event", error);
    }
  });

  socket.on("stopTyping", async ({ receiverId } = {}) => {
    try {
      if (await canSendTypingEvent(receiverId)) emitToUser(receiverId, "stopTyping", { senderId: userId });
    } catch (error) {
      logSocketError("Failed to authorize stop-typing event", error);
    }
  });

  socket.on("disconnect", async () => {
    if (process.env.NODE_ENV !== "production") {
      console.log("A user disconnected", socket.id);
    }

    if (userId && userSocketMap[userId]) {
      userSocketMap[userId].delete(socket.id);
      if (userSocketMap[userId].size === 0) delete userSocketMap[userId];
    }
    await emitOnlineUsers();
  });
});

export { io, app, server };
