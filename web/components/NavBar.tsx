"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// NavBar — Bottom navigation + header
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { motion } from "framer-motion";
import { useShieldStore } from "@/lib/store";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "sms",       label: "SMS Guard",  icon: "💬" },
  { id: "calls",     label: "Call Shield",icon: "📞" },
  { id: "demo",      label: "Live Demo",  icon: "▶" },
  { id: "coach",     label: "AI Coach",   icon: "🤖" },
] as const;

export default function NavBar() {
  const { activeTab, setActiveTab } = useShieldStore();

  return (
    <>
      {/* ── TOP HEADER ─────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: "linear-gradient(to bottom, rgba(3,7,18,0.95) 0%, rgba(3,7,18,0.6) 100%)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0,245,255,0.08)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ filter: ["drop-shadow(0 0 8px #00f5ff)", "drop-shadow(0 0 18px #00f5ff)", "drop-shadow(0 0 8px #00f5ff)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"
                fill="rgba(0,245,255,0.12)" stroke="#00f5ff" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M9 12l2 2 4-4" stroke="#00f5ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
          <div>
            <h1 className="font-orbitron font-bold text-lg leading-none gradient-text-cyan">
              ShieldSense
            </h1>
            <p className="font-mono text-[10px] tracking-widest" style={{ color: "rgba(0,245,255,0.5)" }}>
              AI COGNITIVE DEFENSE
            </p>
          </div>
        </div>

        {/* Status indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-2 h-2 rounded-full"
              style={{ background: "#00e676" }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="font-mono text-xs" style={{ color: "rgba(0,230,118,0.8)" }}>
              AI ACTIVE
            </span>
          </div>
          <div className="glass px-3 py-1 rounded-full">
            <span className="font-mono text-xs" style={{ color: "rgba(0,245,255,0.7)" }}>
              v1.0 · PHASE 1
            </span>
          </div>
        </div>
      </header>

      {/* ── BOTTOM NAV ─────────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 pt-2"
        style={{
          background: "linear-gradient(to top, rgba(3,7,18,0.98) 0%, rgba(3,7,18,0.6) 100%)",
          backdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(0,245,255,0.08)",
        }}
      >
        <div className="flex justify-around max-w-2xl mx-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all relative"
                style={{
                  background: isActive ? "rgba(0,245,255,0.08)" : "transparent",
                  border: isActive ? "1px solid rgba(0,245,255,0.2)" : "1px solid transparent",
                }}
                whileTap={{ scale: 0.92 }}
              >
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-xl"
                    style={{ background: "rgba(0,245,255,0.05)" }}
                    layoutId="nav-active"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="text-lg leading-none">{tab.icon}</span>
                <span
                  className="font-mono text-[9px] uppercase tracking-wider font-medium"
                  style={{ color: isActive ? "#00f5ff" : "rgba(255,255,255,0.35)" }}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div
                    className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                    style={{ background: "linear-gradient(90deg, transparent, #00f5ff, transparent)" }}
                    layoutId="nav-indicator"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
