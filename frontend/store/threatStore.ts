import { create } from "zustand";
import { ThreatEvent } from "@/store/types";

type ThreatState = {
  activeThreatScore: number;
  recentEvents: ThreatEvent[];
  pushThreat: (event: ThreatEvent) => void;
};

export const useThreatStore = create<ThreatState>((set) => ({
  activeThreatScore: 18,
  recentEvents: [],
  pushThreat: (event) =>
    set((state) => ({
      activeThreatScore: event.score,
      recentEvents: [event, ...state.recentEvents].slice(0, 40)
    }))
}));
