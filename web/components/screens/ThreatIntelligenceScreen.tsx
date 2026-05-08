"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Database, AlertTriangle, Shield, RefreshCw, ChevronDown, ChevronUp, Clock, Zap } from "lucide-react";

interface ThreatRecord {
  id: string; phone: string; scam_type: string;
  risk_level: "LOW" | "MEDIUM" | "HIGH"; risk_score: number; confidence: number;
  transcript: string; reasons: string[]; matched_keywords: string[];
  times_detected: number; first_seen: string; last_seen: string; ai_classification: string;
}

const RISK_STYLE: Record<string, string> = {
  HIGH:   "text-red-400 bg-red-500/10 border-red-500/30",
  MEDIUM: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  LOW:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
};

const CLASS_STYLE: Record<string, string> = {
  AI_CONFIRMED_SCAM: "text-red-300 bg-red-500/20 border-red-500/40",
  AI_SUSPICIOUS:     "text-amber-300 bg-amber-500/20 border-amber-500/40",
  AI_SAFE:           "text-emerald-300 bg-emerald-500/20 border-emerald-500/40",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function ThreatIntelligenceScreen() {
  const [threats, setThreats] = useState<ThreatRecord[]>([]);
  const [stats, setStats] = useState({ total: 0, high_risk_count: 0 });
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "HIGH" | "MEDIUM" | "LOW">("ALL");

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/threat-intelligence");
      const d = await r.json();
      setThreats(d.threats ?? []);
      setStats({ total: d.total, high_risk_count: d.high_risk_count });
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === "ALL" ? threats : threats.filter(t => t.risk_level === filter);

  return (
    <div className="max-w-6xl mx-auto pb-24 md:pb-6 flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <Database className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Threat Intelligence Database</h2>
            <p className="text-sm text-slate-400">AI-confirmed scam numbers · Auto-updated · No user reporting needed</p>
          </div>
        </div>
        <button onClick={load} className="p-3 rounded-xl glass-card border border-slate-700 hover:border-slate-600 transition-all">
          <RefreshCw className={`w-4 h-4 text-slate-400 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Flagged",     value: stats.total,           icon: Database,      color: "text-cyan-400",    bg: "bg-cyan-500/10"   },
          { label: "High Risk",          value: stats.high_risk_count, icon: AlertTriangle, color: "text-red-400",     bg: "bg-red-500/10"    },
          { label: "AI Confirmed Scam", value: threats.filter(t => t.ai_classification === "AI_CONFIRMED_SCAM").length, icon: Zap, color: "text-red-400", bg: "bg-red-500/10" },
          { label: "Unique Scam Types", value: new Set(threats.map(t => t.scam_type)).size, icon: Shield, color: "text-emerald-400", bg: "bg-emerald-500/10" },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass-card rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-2xl font-bold font-orbitron ${s.color}`}>{loading ? "—" : s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Live feed banner */}
      <div className="glass-card rounded-2xl px-5 py-3 flex items-center gap-3 border border-red-500/20">
        <motion.div className="w-2 h-2 rounded-full bg-red-500"
          animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        <p className="text-xs text-slate-300 font-mono">
          <span className="text-red-400 font-bold">AI ACTIVE</span> — Continuously scanning call patterns for new threats. No user input required.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-1 flex gap-1 w-fit">
        {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all
              ${filter === f
                ? f === "HIGH" ? "bg-red-500/20 text-red-300 border border-red-500/30"
                  : f === "MEDIUM" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : f === "LOW" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-slate-700 text-white"
                : "text-slate-500 hover:text-slate-300"}`}>{f}
          </button>
        ))}
      </div>

      {/* Threat table */}
      <div className="flex flex-col gap-3">
        {loading && Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 animate-pulse h-20 bg-slate-800/30" />
        ))}

        <AnimatePresence>
          {!loading && filtered.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl overflow-hidden">

              {/* Row */}
              <button className="w-full flex items-center gap-4 p-5 hover:bg-slate-800/30 transition-colors"
                onClick={() => setExpanded(expanded === t.id ? null : t.id)}>

                <div className={`px-3 py-1.5 rounded-xl text-xs font-black border flex-shrink-0 ${RISK_STYLE[t.risk_level]}`}>
                  {t.risk_score}
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-mono text-white">{t.phone}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${CLASS_STYLE[t.ai_classification] ?? ""}`}>
                      {t.ai_classification.replace(/_/g, " ")}
                    </span>
                    <span className="text-[10px] text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full">{t.scam_type}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{t.transcript}</p>
                </div>

                <div className="hidden sm:flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-bold text-slate-300">{t.times_detected}× detected</span>
                  <span className="text-[10px] text-slate-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{fmt(t.last_seen)}
                  </span>
                </div>

                {expanded === t.id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {/* Expanded */}
              <AnimatePresence>
                {expanded === t.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <div className="px-5 pb-5 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Transcript</p>
                        <p className="text-sm text-slate-300 bg-slate-900/40 rounded-xl p-3 leading-relaxed">{t.transcript}</p>
                      </div>
                      <div className="flex flex-col gap-3">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">AI Reasons</p>
                          <ul className="flex flex-col gap-1.5">
                            {t.reasons.map((r, ri) => (
                              <li key={ri} className="flex items-center gap-2 text-xs text-slate-300">
                                <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />{r}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Flagged Keywords</p>
                          <div className="flex flex-wrap gap-1.5">
                            {t.matched_keywords.map(kw => (
                              <span key={kw} className="text-[10px] px-2 py-0.5 rounded bg-red-500/15 border border-red-500/20 text-red-300 font-mono">{kw}</span>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-lg bg-slate-800/40 text-center">
                            <p className="text-[10px] text-slate-500">Confidence</p>
                            <p className="text-sm font-bold text-white">{t.confidence}%</p>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-800/40 text-center">
                            <p className="text-[10px] text-slate-500">First Seen</p>
                            <p className="text-[10px] font-bold text-white">{fmt(t.first_seen)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>

        {!loading && filtered.length === 0 && (
          <div className="glass-card rounded-3xl p-12 text-center">
            <Shield className="w-12 h-12 text-emerald-500/40 mx-auto mb-4" />
            <p className="text-slate-500">No {filter !== "ALL" ? filter : ""} threats in database.</p>
          </div>
        )}
      </div>
    </div>
  );
}
