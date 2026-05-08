import { create } from "zustand";

type AuthState = {
  userId: string | null;
  token: string | null;
  isAuthenticated: boolean;
  bootstrapAuth: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  userId: "demo-user",
  token: "mock-token",
  isAuthenticated: true,
  bootstrapAuth: () => set({ isAuthenticated: true }),
  logout: () => set({ userId: null, token: null, isAuthenticated: false })
}));
