import { create } from "zustand";
import { Axiosinstance, SOCKET_URL } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { formatAuthError } from "../lib/apiError";

let authCheckPromise = null;
let authRequestInFlight = false;

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isLoading: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  onlineUsers: [],
  socket: null,

  checkAuth: () => {
    if (authCheckPromise) return authCheckPromise;

    authCheckPromise = (async () => {
      try {
        const res = await Axiosinstance.get("/auth/check");

        set({ authUser: res.data });
        get().connectSocket();
      } catch (error) {
        set({ authUser: null });
        if (error?.response?.status !== 401) {
          toast.error(formatAuthError(error, "checkAuth"));
        }
      } finally {
        set({ isCheckingAuth: false });
        authCheckPromise = null;
      }
    })();

    return authCheckPromise;
  },

  signup: async (data) => {
    if (authRequestInFlight) return;
    authRequestInFlight = true;
    set({ isLoading: true });

    try {
      const res = await Axiosinstance.post("/auth/signup", data);

      set({ authUser: res.data });
      toast.success("Account created");

      get().connectSocket();
    } catch (error) {
      toast.error(formatAuthError(error, "signup"));
    } finally {
      authRequestInFlight = false;
      set({ isLoading: false });
    }
  },

  login: async (data) => {
    if (authRequestInFlight) return;
    authRequestInFlight = true;
    set({ isLoading: true });

    try {
      const res = await Axiosinstance.post("/auth/login", data);

      set({ authUser: res.data });
      toast.success("Welcome back");

      get().connectSocket();
    } catch (error) {
      toast.error(formatAuthError(error, "login"));
    } finally {
      authRequestInFlight = false;
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await Axiosinstance.post("/auth/logout");

      set({ authUser: null });
      toast.success("Signed out");

      get().disconnectSocket();
    } catch (error) {
      toast.error(formatAuthError(error, "logout"));
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, isUpdatingProfile: true });

    try {
      const res = await Axiosinstance.put("/auth/update-profile", data);

      set({ authUser: res.data });
      toast.success("Profile updated");
      return true;

    } catch (error) {
      toast.error(formatAuthError(error, "updateProfile"));
      return false;
    } finally {
      set({ isLoading: false, isUpdatingProfile: false });
    }
  },

  connectSocket: () => {
    try {
      const { authUser } = get();
      
      if (!authUser || get().socket) return;
      
      const socket = io(SOCKET_URL, {
        autoConnect: false,
        withCredentials: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 500,
        reconnectionDelayMax: 5000,
        timeout: 10000,
        transports: ["websocket", "polling"],
      });
      
      socket.on("getOnlineUsers", (userIds) => {
        set({ onlineUsers: userIds });
      });

      socket.on("connect_error", (error) => {
        if (get().socket !== socket) return;

        if (error.message === "Unauthorized socket") {
          socket.disconnect();
          set({ authUser: null, socket: null, onlineUsers: [] });
          toast.error("Session expired. Sign in again.");
        }

        if (import.meta.env.MODE === "development") {
          console.error("Socket connection error:", error.message);
        }
      });

      set({ socket });
      socket.connect();
    } catch (error) {
      if (import.meta.env.MODE === "development") {
        console.error("Error connecting socket:", error);
      }
    }
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) socket.disconnect();
    set({ socket: null, onlineUsers: [] });
  },

}));
