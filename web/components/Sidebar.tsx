"use client";
import { motion } from "framer-motion";
import { useShieldStore, type TabType } from "@/lib/store";
import { LayoutDashboard, MessageSquareWarning, PhoneCall, Radio, BrainCircuit, ShieldAlert, Lightbulb, Mic, BarChart3, Clock, Database, Shield, PhoneIncoming, ShieldBan } from "lucide-react";

export default function Sidebar() {
  const { activeTab, setActiveTab } = useShieldStore();

  const sections = [
    {
      label: "Core",
      items: [
        { id: "dashboard", label: "Dashboard",   icon: LayoutDashboard },
        { id: "sms",       label: "SMS Intel",   icon: MessageSquareWarning },
        { id: "calls",     label: "Voice Intel", icon: PhoneCall },
      ]
    },
    {
      label: "🔴 AI Call Defense",
      items: [
        { id: "live-call", label: "Live Call Sim",    icon: PhoneIncoming },
        { id: "threat-db", label: "Threat Intel DB",  icon: ShieldBan },
      ]
    },
    {
      label: "AI Risk Engine",
      items: [
        { id: "voice",     label: "Voice Analyzer",  icon: Mic },
        { id: "analytics", label: "Scam Analytics",  icon: BarChart3 },
        { id: "history",   label: "History",         icon: Clock },
        { id: "dataset",   label: "Datasets",        icon: Database },
      ]
    },
    {
      label: "Tools",
      items: [
        { id: "report",    label: "Report Scam",  icon: ShieldAlert },
        { id: "tips",      label: "Safety Tips",  icon: Lightbulb },
        { id: "demo",      label: "Live Demo",    icon: Radio },
        { id: "coach",     label: "AI Coach",     icon: BrainCircuit },
      ]
    }
  ];

  return (
    <aside className="hidden md:flex flex-col h-screen sticky top-0 border-r border-[var(--border-glass)] glass-panel z-50">
      {/* Brand */}
      <div className="p-6 flex items-center gap-3 border-b border-[var(--border-glass)]">
        <motion.div 
          className="w-10 h-10 rounded-xl flex items-center justify-center glow-primary"
          style={{ background: "linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))" }}
          animate={{ boxShadow: ["0 0 10px rgba(6,182,212,0.3)", "0 0 25px rgba(6,182,212,0.6)", "0 0 10px rgba(6,182,212,0.3)"] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Shield className="w-6 h-6 text-white" />
        </motion.div>
        <div>
          <h1 className="font-orbitron font-bold text-lg text-white tracking-wide">ShieldSense</h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Cognitive Defense</p>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-4 mb-1">{section.label}</p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 font-medium text-sm
                      ${isActive
                        ? "bg-gradient-to-r from-[rgba(6,182,212,0.15)] to-transparent border-l-2 border-cyan-400 text-white"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                      }`}
                  >
                    <item.icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
                    {item.label}
                    {isActive && (
                      <motion.div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" layoutId="activeDot" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      <div className="p-6 border-t border-[var(--border-glass)]">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-200">System Active</p>
            <p className="text-[10px] text-slate-500 font-mono">v2.4.0-production</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
