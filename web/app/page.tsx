"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ShieldSense — Main SaaS Dashboard Shell
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

// Screens
import DashboardScreen from "@/components/screens/DashboardScreen";
import SmsScreen       from "@/components/screens/SmsScreen";
import CallsScreen     from "@/components/screens/CallsScreen";
import DemoScreen      from "@/components/screens/DemoScreen";
import CoachScreen     from "@/components/screens/CoachScreen";
import ReportScreen        from "@/components/screens/ReportScreen";
import TipsScreen          from "@/components/screens/TipsScreen";
import OnboardingScreen    from "@/components/screens/OnboardingScreen";
import MobileNav           from "@/components/MobileNav";
import VoiceAnalysisScreen from "@/components/screens/VoiceAnalysisScreen";
import AnalyticsScreen     from "@/components/screens/AnalyticsScreen";
import HistoryScreen       from "@/components/screens/HistoryScreen";
import DatasetScreen       from "@/components/screens/DatasetScreen";
import LiveCallScreen      from "@/components/screens/LiveCallScreen";
import ThreatIntelligenceScreen from "@/components/screens/ThreatIntelligenceScreen";
import { useShieldStore } from "@/lib/store";

// ── SPLASH SCREEN ──────────────────────────
function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center bg-[var(--bg-app)] z-50 overflow-hidden"
      exit={{ opacity: 0, filter: "blur(20px)" }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      <div className="relative flex flex-col items-center">
        {/* Soft glowing background orb */}
        <motion.div 
          className="absolute w-[400px] h-[400px] rounded-full blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Logo Text */}
        <motion.div 
          className="relative z-10 text-center"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, type: "spring" }}
        >
          <h1 className="font-orbitron font-bold text-5xl text-white tracking-widest mb-4">
            ShieldSense <span className="text-cyan-400">AI</span>
          </h1>
          <p className="font-mono text-sm tracking-[0.3em] text-slate-400 uppercase">
            Cognitive Security Platform
          </p>
        </motion.div>

        {/* Startup Loader */}
        <motion.div className="mt-12 w-64 h-1 bg-slate-800 rounded-full overflow-hidden relative">
          <motion.div className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 to-blue-500"
            initial={{ width: "0%" }} animate={{ width: "100%" }}
            transition={{ duration: 2.2, ease: "easeInOut" }} 
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

// ── SCREEN ROUTER ───────────────────────────
function ScreenContent({ tab }: { tab: string }) {
  switch (tab) {
    case "dashboard": return <DashboardScreen />;
    case "sms":       return <SmsScreen />;
    case "calls":     return <CallsScreen />;
    case "demo":      return <DemoScreen />;
    case "coach":     return <CoachScreen />;
    case "report":    return <ReportScreen />;
    case "tips":      return <TipsScreen />;
    case "voice":     return <VoiceAnalysisScreen />;
    case "analytics": return <AnalyticsScreen />;
    case "history":   return <HistoryScreen />;
    case "dataset":   return <DatasetScreen />;
    case "live-call": return <LiveCallScreen />;
    case "threat-db": return <ThreatIntelligenceScreen />;
    default:          return <DashboardScreen />;
  }
}

// ── MAIN APP SHELL ──────────────────────────
export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const { activeTab, startSimulation, stopSimulation, isOnboarded } = useShieldStore();

  useEffect(() => {
    startSimulation();
    return () => stopSimulation();
  }, [startSimulation, stopSimulation]);

  return (
    <main>
      <AnimatePresence>
        {showSplash && <SplashScreen key="splash" onDone={() => setShowSplash(false)} />}
      </AnimatePresence>

      {!showSplash && !isOnboarded && (
        <OnboardingScreen />
      )}

      {!showSplash && isOnboarded && (
        <motion.div
          className="app-layout"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Left Sidebar (Desktop) */}
          <Sidebar />

          {/* Right Main Content */}
          <div className="flex flex-col min-h-screen relative overflow-hidden pb-16 md:pb-0">
            <Header />
            
            {/* Global Scanline effect overlaying the main content area */}
            <div className="absolute inset-0 pointer-events-none z-0">
              <div className="scan-effect absolute inset-0" />
            </div>

            {/* Content Container */}
            <div className="flex-1 p-6 md:p-10 z-10 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="max-w-7xl mx-auto"
                >
                  <ScreenContent tab={activeTab} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Navigation (Mobile) */}
          <MobileNav />
        </motion.div>
      )}
    </main>
  );
}
