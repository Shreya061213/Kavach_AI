import { create } from "zustand";
import { CoachMessageEvent, DeepfakeAlertEvent, TranscriptEvent, WaveformState } from "@/store/types";

type RealtimeState = {
  transcript: TranscriptEvent[];
  deepfakeAlerts: DeepfakeAlertEvent[];
  coachMessages: CoachMessageEvent[];
  waveformState: WaveformState;
  isDemoRunning: boolean;
  pushTranscript: (event: TranscriptEvent) => void;
  pushDeepfakeAlert: (event: DeepfakeAlertEvent) => void;
  pushCoachMessage: (event: CoachMessageEvent) => void;
  setWaveformState: (state: WaveformState) => void;
  setDemoRunning: (state: boolean) => void;
  resetRealtime: () => void;
};

export const useRealtimeStore = create<RealtimeState>((set) => ({
  transcript: [],
  deepfakeAlerts: [],
  coachMessages: [],
  waveformState: "calm",
  isDemoRunning: false,
  pushTranscript: (event) => set((state) => ({ transcript: [...state.transcript, event].slice(-20) })),
  pushDeepfakeAlert: (event) => set((state) => ({ deepfakeAlerts: [event, ...state.deepfakeAlerts].slice(0, 5) })),
  pushCoachMessage: (event) => set((state) => ({ coachMessages: [event, ...state.coachMessages].slice(0, 5) })),
  setWaveformState: (state) => set({ waveformState: state }),
  setDemoRunning: (state) => set({ isDemoRunning: state }),
  resetRealtime: () =>
    set({
      transcript: [],
      deepfakeAlerts: [],
      coachMessages: [],
      waveformState: "calm",
      isDemoRunning: false
    })
}));
