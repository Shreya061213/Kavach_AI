"use client";
import { motion } from "framer-motion";
import { TrendingUp, AlertTriangle, ShieldCheck, Activity, BarChart3 } from "lucide-react";

const SCAM_DISTRIBUTION = [
  { type: "Banking Scam",     count: 38, color: "#3b82f6" },
  { type: "OTP Scam",         count: 27, color: "#ec4899" },
  { type: "Fake Police Scam", count: 18, color: "#ef4444" },
  { type: "Phishing",         count: 24, color: "#f43f5e" },
  { type: "Lottery Scam",     count: 15, color: "#eab308" },
  { type: "Loan Scam",        count: 12, color: "#f97316" },
  { type: "AI Voice Scam",    count: 9,  color: "#8b5cf6" },
  { type: "UPI Scam",         count: 21, color: "#a855f7" },
];

const DAILY = [
  { day: "Mon", high: 12, medium: 8, low: 5 },
  { day: "Tue", high: 19, medium: 11, low: 7 },
  { day: "Wed", high: 8,  medium: 14, low: 9 },
  { day: "Thu", high: 24, medium: 9,  low: 4 },
  { day: "Fri", high: 16, medium: 12, low: 6 },
  { day: "Sat", high: 21, medium: 7,  low: 3 },
  { day: "Sun", high: 14, medium: 10, low: 8 },
];

const THREAT_TIMELINE = [
  { time: "09:14", type: "Banking Scam",     risk: "HIGH",   text: "Your SBI account is blocked. Share OTP..." },
  { time: "09:31", type: "Phishing",         risk: "MEDIUM", text: "Click link to claim your Flipkart reward..." },
  { time: "10:02", type: "Fake Police Scam", risk: "HIGH",   text: "This is Inspector Verma from CBI..." },
  { time: "10:45", type: "OTP Scam",         risk: "HIGH",   text: "Send OTP to verify your Paytm account..." },
  { time: "11:12", type: "Loan Scam",        risk: "MEDIUM", text: "Your loan of ₹2 lakh is pre-approved..." },
  { time: "11:57", type: "Lottery Scam",     risk: "LOW",    text: "You have been selected for a special offer..." },
];

const RISK_COLOR: Record<string, string> = {
  HIGH:   "text-red-400 bg-red-500/10 border-red-500/30",
  MEDIUM: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  LOW:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
};

const maxDaily = Math.max(...DAILY.map(d => d.high + d.medium + d.low));
const total = SCAM_DISTRIBUTION.reduce((a, b) => a + b.count, 0);

export default function AnalyticsScreen() {
  return (
    <div className="max-w-7xl mx-auto pb-24 md:pb-6 flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
          <BarChart3 className="w-6 h-6 text-violet-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Scam Analytics</h2>
          <p className="text-sm text-slate-400">7-day overview of threat intelligence</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Analyzed",   value: "164",  icon: Activity,      color: "text-cyan-400",    bg: "bg-cyan-500/10"   },
          { label: "High Risk",         value: "114",  icon: AlertTriangle, color: "text-red-400",     bg: "bg-red-500/10"    },
          { label: "Medium Risk",       value: "71",   icon: TrendingUp,    color: "text-amber-400",   bg: "bg-amber-500/10"  },
          { label: "Blocked Threats",   value: "148",  icon: ShieldCheck,   color: "text-emerald-400", bg: "bg-emerald-500/10"},
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-4`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-2xl font-bold font-orbitron ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Daily Bar Chart */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <p className="text-sm font-bold text-slate-300 mb-6">Daily Threat Volume</p>
          <div className="flex items-end gap-3 h-44">
            {DAILY.map((d, i) => {
              const totalH = d.high + d.medium + d.low;
              const pct = (totalH / maxDaily) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col justify-end rounded-xl overflow-hidden" style={{ height: "140px" }}>
                    <motion.div style={{ height: `${(d.high / maxDaily) * 140}px` }}
                      className="w-full bg-red-500/70" initial={{ height: 0 }} animate={{ height: (d.high / maxDaily) * 140 }} transition={{ delay: i * 0.05 }} />
                    <motion.div style={{ height: `${(d.medium / maxDaily) * 140}px` }}
                      className="w-full bg-amber-500/70" initial={{ height: 0 }} animate={{ height: (d.medium / maxDaily) * 140 }} transition={{ delay: i * 0.05 + 0.1 }} />
                    <motion.div style={{ height: `${(d.low / maxDaily) * 140}px` }}
                      className="w-full bg-emerald-500/70" initial={{ height: 0 }} animate={{ height: (d.low / maxDaily) * 140 }} transition={{ delay: i * 0.05 + 0.2 }} />
                  </div>
                  <span className="text-[10px] text-slate-500">{d.day}</span>
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-4">
            {[["High", "#ef4444"], ["Medium", "#f59e0b"], ["Low", "#10b981"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c as string }} />
                <span className="text-xs text-slate-500">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scam Type Donut */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6">
          <p className="text-sm font-bold text-slate-300 mb-4">Scam Type Distribution</p>
          <div className="flex flex-col gap-2">
            {SCAM_DISTRIBUTION.map((s, i) => {
              const pct = Math.round((s.count / total) * 100);
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">{s.type}</span>
                    <span className="text-xs font-bold text-slate-300 font-mono">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full"
                      style={{ backgroundColor: s.color }}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ delay: i * 0.05, duration: 0.6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Threat Timeline */}
      <div className="glass-card rounded-3xl p-6">
        <p className="text-sm font-bold text-slate-300 mb-6">Today's Threat Timeline</p>
        <div className="relative flex flex-col gap-0">
          <div className="absolute left-[52px] top-0 bottom-0 w-px bg-slate-800" />
          {THREAT_TIMELINE.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="flex items-start gap-4 pb-6 last:pb-0 relative">
              <span className="text-[10px] font-mono text-slate-600 w-10 text-right pt-1 shrink-0">{t.time}</span>
              <div className="w-3 h-3 rounded-full mt-1 z-10 shrink-0"
                style={{ backgroundColor: t.risk === "HIGH" ? "#ef4444" : t.risk === "MEDIUM" ? "#f59e0b" : "#10b981" }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-200">{t.type}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${RISK_COLOR[t.risk]}`}>{t.risk}</span>
                </div>
                <p className="text-xs text-slate-500 truncate">{t.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
