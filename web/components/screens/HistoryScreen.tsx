"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ChevronDown, ChevronUp, AlertTriangle, ShieldCheck, Activity } from "lucide-react";

const MOCK_HISTORY = [
  { id: "1", timestamp: "2026-05-08T04:23:00Z", risk_level: "HIGH",   risk_score: 92, scam_types: ["Banking Scam", "OTP Scam"], transcript: "Your SBI account is blocked. Share OTP immediately to unblock.", reasons: ["OTP theft attempt", "Urgency tactic", "Account block threat"] },
  { id: "2", timestamp: "2026-05-08T03:45:00Z", risk_level: "HIGH",   risk_score: 87, scam_types: ["Fake Police Scam"], transcript: "This is Inspector Verma from Delhi CBI. An FIR has been filed against your Aadhaar.", reasons: ["Arrest threat", "Authority impersonation", "Fear tactic"] },
  { id: "3", timestamp: "2026-05-08T02:12:00Z", risk_level: "MEDIUM", risk_score: 55, scam_types: ["Phishing"], transcript: "Click this link to verify your account before it expires tonight.", reasons: ["Phishing link detected", "Urgency tactic"] },
  { id: "4", timestamp: "2026-05-08T01:05:00Z", risk_level: "MEDIUM", risk_score: 48, scam_types: ["Lottery Scam"], transcript: "Congratulations! You have been selected for a special cashback reward.", reasons: ["Prize lure detected", "Urgency signal"] },
  { id: "5", timestamp: "2026-05-07T22:30:00Z", risk_level: "LOW",    risk_score: 18, scam_types: ["Unknown"], transcript: "Please verify your mobile number by replying to this message.", reasons: ["Mild data harvesting signal"] },
  { id: "6", timestamp: "2026-05-07T21:14:00Z", risk_level: "HIGH",   risk_score: 95, scam_types: ["UPI Scam", "OTP Scam"], transcript: "Send UPI pin to complete the refund of ₹8000 to your account right now.", reasons: ["Fund transfer demand", "OTP request", "Urgency pressure"] },
];

const RISK_COLOR: Record<string, string> = {
  HIGH:   "text-red-400 bg-red-500/10 border-red-500/30",
  MEDIUM: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  LOW:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function HistoryScreen() {
  const [filter, setFilter] = useState<"ALL" | "HIGH" | "MEDIUM" | "LOW">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = filter === "ALL" ? MOCK_HISTORY : MOCK_HISTORY.filter(h => h.risk_level === filter);

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-6 flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center">
          <Clock className="w-6 h-6 text-slate-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Analysis History</h2>
          <p className="text-sm text-slate-400">Past risk analyses · Click to expand full report</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-1 flex gap-1 w-fit">
        {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all
              ${filter === f
                ? f === "HIGH" ? "bg-red-500/20 text-red-300 border border-red-500/30"
                  : f === "MEDIUM" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : f === "LOW" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-slate-700 text-white"
                : "text-slate-500 hover:text-slate-300"}`}>
            {f}
          </button>
        ))}
      </div>

      {/* History List */}
      <div className="flex flex-col gap-3">
        <AnimatePresence>
          {filtered.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl overflow-hidden">

              {/* Row */}
              <button className="w-full flex items-center gap-4 p-5 hover:bg-slate-800/40 transition-colors"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}>

                {/* Risk Indicator */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border ${RISK_COLOR[item.risk_level]}`}>
                  <span className="text-lg font-orbitron font-bold">{item.risk_score}</span>
                </div>

                {/* Main Info */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${RISK_COLOR[item.risk_level]}`}>
                      {item.risk_level}
                    </span>
                    {item.scam_types.map(t => (
                      <span key={t} className="text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 truncate">{item.transcript}</p>
                </div>

                {/* Time */}
                <div className="text-right shrink-0 hidden sm:block">
                  <p className="text-xs text-slate-300 font-mono">{formatTime(item.timestamp)}</p>
                  <p className="text-[10px] text-slate-600">{formatDate(item.timestamp)}</p>
                </div>

                {expanded === item.id ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>

              {/* Expanded Detail */}
              <AnimatePresence>
                {expanded === item.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="px-5 pb-5 border-t border-slate-800 pt-4 flex flex-col gap-4">

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Full Transcript</p>
                        <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/40 p-4 rounded-xl">{item.transcript}</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">AI Reasons</p>
                        <ul className="flex flex-col gap-2">
                          {item.reasons.map((r, ri) => (
                            <li key={ri} className="flex items-center gap-2 text-xs text-slate-300">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="glass-card rounded-3xl p-12 text-center">
            <ShieldCheck className="w-12 h-12 text-emerald-500/40 mx-auto mb-4" />
            <p className="text-slate-500">No {filter} risk analyses found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
