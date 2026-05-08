// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ShieldSense — Zustand Global State Store
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { create } from "zustand";
import { SMS_THREATS, CALL_THREATS, DASHBOARD_STATS, DEMO_SEGMENTS, type SMSThreat, type CallThreat, type DemoSegment } from "@/lib/mockData";

// ── TYPES ────────────────────────────────

export type TabType = "dashboard" | "sms" | "calls" | "demo" | "coach" | "report" | "tips" | "voice" | "analytics" | "history" | "dataset" | "live-call" | "threat-db";

interface DemoState {
  isRunning: boolean;
  currentSegmentIndex: number;
  currentSegment: DemoSegment | null;
  allSegments: DemoSegment[];
  transcriptHistory: DemoSegment[];
}

interface AppState {
  // Navigation
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;

  // Onboarding
  isOnboarded: boolean;
  completeOnboarding: () => void;

  // Threats
  smsThreats: SMSThreat[];
  callThreats: CallThreat[];

  // Dashboard stats (live-updating)
  stats: typeof DASHBOARD_STATS;
  threatsBlockedLive: number;
  incrementThreatsBlocked: () => void;

  // Demo scenario
  demo: {
    isRunning: boolean;
    currentSegmentIndex: number;
    currentSegment: DemoSegment | null;
    allSegments: DemoSegment[];
    transcriptHistory: DemoSegment[];
  };
  startDemo: () => void;
  stopDemo: () => void;
  advanceDemoSegment: () => Promise<void>;

  // SMS analysis
  smsInput: string;
  setSmsInput: (val: string) => void;
  smsAnalysisResult: {
    threat_score: number;
    threat_type: string;
    manipulation_tactics: string[];
    ai_analysis: string;
    is_safe: boolean;
  } | null;
  isAnalyzingSms: boolean;
  analyzeSms: () => Promise<void>;

  // Shield orb state
  shieldPulseLevel: number; // 0-3: calm, alert, danger, critical
  setShieldPulse: (level: number) => void;
  isShieldActive: boolean;
  setShieldActive: (val: boolean) => void;

  // Live Simulation Engine
  globalLogs: { id: string; time: string; event: string; source: string; severity: string }[];
  addLiveLog: (log: any) => void;
  simulationInterval: NodeJS.Timeout | null;
  startSimulation: () => void;
  stopSimulation: () => void;
}

// ── STORE ────────────────────────────────

export const useShieldStore = create<AppState>((set, get) => ({
  activeTab: "dashboard",
  setActiveTab: (tab) => set({ activeTab: tab }),

  isOnboarded: false,
  completeOnboarding: () => set({ isOnboarded: true }),

  smsThreats: SMS_THREATS,
  callThreats: CALL_THREATS,

  stats: DASHBOARD_STATS,
  threatsBlockedLive: DASHBOARD_STATS.threats_blocked_today,
  incrementThreatsBlocked: () =>
    set((s) => ({ threatsBlockedLive: s.threatsBlockedLive + 1 })),

  demo: {
    isRunning: false,
    currentSegmentIndex: -1,
    currentSegment: null,
    allSegments: DEMO_SEGMENTS,
    transcriptHistory: [],
  },

  startDemo: () => {
    set({
      demo: {
        isRunning: true,
        currentSegmentIndex: 0,
        currentSegment: DEMO_SEGMENTS[0],
        allSegments: DEMO_SEGMENTS,
        transcriptHistory: [DEMO_SEGMENTS[0]],
      },
    });
  },

  stopDemo: () => {
    set({
      demo: {
        isRunning: false,
        currentSegmentIndex: -1,
        currentSegment: null,
        allSegments: DEMO_SEGMENTS,
        transcriptHistory: [],
      },
    });
  },

  advanceDemoSegment: async () => {
    const { demo } = get();
    const nextIdx = demo.currentSegmentIndex + 1;
    if (nextIdx < DEMO_SEGMENTS.length) {
      // Get base segment from mock to get the transcript text
      const baseSeg = DEMO_SEGMENTS[nextIdx];
      
      // Let's optimistic UI update the transcript so it shows up immediately
      // with a "pending" analysis state.
      const tempSeg = { ...baseSeg, threat_score: 0, alert: "Analyzing...", coaching: null };
      
      set({
        demo: {
          ...demo,
          currentSegmentIndex: nextIdx,
          currentSegment: tempSeg,
          transcriptHistory: [...demo.transcriptHistory, tempSeg],
        },
      });

      try {
        const fullTranscriptSoFar = [...demo.transcriptHistory, tempSeg]
          .map(s => s.transcript)
          .join(" | ");

        const res = await fetch('/api/analyze-call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: fullTranscriptSoFar }),
        });

        if (res.ok) {
          const aiData = await res.json();
          // Update the segment with real AI data
          const updatedSeg = {
            ...baseSeg,
            threat_score: aiData.threat_score,
            alert: aiData.threat_level === "safe" ? null : `Detected: ${aiData.manipulation_tactics.join(", ")}`,
            coaching: aiData.ai_analysis
          };

          // Re-fetch state in case it changed
          const currentState = get().demo;
          
          // Replace the temporary segment with the AI updated one
          const updatedHistory = [...currentState.transcriptHistory];
          updatedHistory[updatedHistory.length - 1] = updatedSeg;

          set({
            demo: {
              ...currentState,
              currentSegment: updatedSeg,
              transcriptHistory: updatedHistory,
            },
          });

          if (aiData.threat_score > 80) {
            get().incrementThreatsBlocked();
          }
        }
      } catch (err) {
        console.error("Call Analysis Error:", err);
      }
      
    } else {
      set((s) => ({
        demo: { ...s.demo, isRunning: false },
      }));
    }
  },

  smsInput: "",
  setSmsInput: (val) => set({ smsInput: val }),
  smsAnalysisResult: null,
  isAnalyzingSms: false,

  analyzeSms: async () => {
    const { smsInput } = get();
    if (!smsInput.trim()) return;
    set({ isAnalyzingSms: true, smsAnalysisResult: null });

    try {
      const response = await fetch('/api/analyze-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: smsInput }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze SMS");
      }

      set({
        isAnalyzingSms: false,
        smsAnalysisResult: data,
      });
    } catch (error) {
      console.error("SMS Analysis error:", error);
      // Fallback in case of error (or missing API key)
      set({
        isAnalyzingSms: false,
        smsAnalysisResult: {
          threat_score: 0,
          threat_type: "safe",
          manipulation_tactics: ["API Error"],
          ai_analysis: "Error connecting to Cerebras AI. Please ensure your CEREBRAS_API_KEY is set in .env.local",
          is_safe: true,
        },
      });
    }
  },

  shieldPulseLevel: 0,
  setShieldPulse: (level) => set({ shieldPulseLevel: level }),
  isShieldActive: true,
  setShieldActive: (val) => set({ isShieldActive: val }),

  globalLogs: [
    { id: "log_1", time: "Just now", event: "Blocked SMS Phishing Link", source: "+91-98765-43210", severity: "high" },
    { id: "log_2", time: "2m ago", event: "Detected Deepfake Audio", source: "Unknown Number", severity: "critical" },
    { id: "log_3", time: "15m ago", event: "Identified Coercion Tactics", source: "alert@paypal-secure.com", severity: "medium" },
  ],
  addLiveLog: (log) => set((s) => ({ globalLogs: [log, ...s.globalLogs].slice(0, 10) })),
  simulationInterval: null,

  startSimulation: () => {
    const { simulationInterval } = get();
    if (simulationInterval) return;

    const interval = setInterval(() => {
      const { isShieldActive, addLiveLog, incrementThreatsBlocked } = get();
      if (!isShieldActive) return;

      const events = [
        { event: "Intercepted Vishing Call", source: "+91-88990-11223", severity: "critical", type: "call" },
        { event: "Blocked Malicious URL", source: "http://sbi-kyc-update.xyz", severity: "high", type: "sms" },
        { event: "Flagged Suspicious Voice Clone", source: "Private Number", severity: "medium", type: "call" },
        { event: "Stopped OTP Theft Attempt", source: "JD-OFFERS", severity: "critical", type: "sms" },
        { event: "Detected Emotional Coercion", source: "+91-77889-99000", severity: "high", type: "call" },
      ];
      
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      const newLog = {
        id: `log_${Date.now()}`,
        time: "Just now",
        ...randomEvent,
      };

      addLiveLog(newLog);
      incrementThreatsBlocked();

      // Also push to specific lists
      if (randomEvent.type === "sms") {
        set((s) => ({
          smsThreats: [{
            id: newLog.id,
            sender: randomEvent.source,
            message: randomEvent.event,
            threat_type: "smishing" as any,
            threat_score: randomEvent.severity === "critical" ? 95 : 85,
            threat_level: randomEvent.severity as any,
            manipulation_tactics: ["Simulated Threat"],
            ai_analysis: "Intercepted live.",
            timestamp: new Date().toISOString(),
            status: "blocked" as any
          }, ...s.smsThreats].slice(0, 10)
        }));
      } else {
        set((s) => ({
          callThreats: [{
            id: newLog.id,
            caller: randomEvent.source,
            caller_display: "Unknown",
            duration: Math.floor(Math.random() * 120),
            threat_type: "vishing" as any,
            threat_score: randomEvent.severity === "critical" ? 92 : 78,
            threat_level: randomEvent.severity as any,
            is_deepfake: randomEvent.event.includes("Voice Clone"),
            voice_clone_probability: Math.random(),
            manipulation_tactics: ["Simulated Coercion"],
            timestamp: new Date().toISOString(),
            status: "blocked" as any
          }, ...s.callThreats].slice(0, 10)
        }));
      }
    }, 8000); // Inject every 8 seconds

    set({ simulationInterval: interval });
  },

  stopSimulation: () => {
    const { simulationInterval } = get();
    if (simulationInterval) {
      clearInterval(simulationInterval);
      set({ simulationInterval: null });
    }
  }
}));
