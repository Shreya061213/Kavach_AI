import { create } from "zustand";
import { ThreatEvent } from "@/store/types";

type AlertState = {
  alerts: ThreatEvent[];
  enqueueAlert: (event: ThreatEvent) => void;
  clearAlerts: () => void;
};

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  enqueueAlert: (event) =>
    set((state) => ({
      alerts: [event, ...state.alerts].slice(0, 20)
    })),
  clearAlerts: () => set({ alerts: [] })
}));
