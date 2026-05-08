import { create } from "zustand";

type UiState = {
  isBooting: boolean;
  selectedTab: "home" | "sms" | "calls";
  setBooting: (value: boolean) => void;
  setSelectedTab: (tab: UiState["selectedTab"]) => void;
};

export const useUiStore = create<UiState>((set) => ({
  isBooting: true,
  selectedTab: "home",
  setBooting: (value) => set({ isBooting: value }),
  setSelectedTab: (tab) => set({ selectedTab: tab })
}));
