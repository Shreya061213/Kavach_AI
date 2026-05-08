import { create } from "zustand";

type WsStatus = "idle" | "connecting" | "connected" | "disconnected";

type WsState = {
  status: WsStatus;
  lastMessageAt: string | null;
  setStatus: (status: WsStatus) => void;
  markMessage: () => void;
};

export const useWebsocketStore = create<WsState>((set) => ({
  status: "idle",
  lastMessageAt: null,
  setStatus: (status) => set({ status }),
  markMessage: () => set({ lastMessageAt: new Date().toISOString() })
}));
