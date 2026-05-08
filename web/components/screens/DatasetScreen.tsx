"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Database, Search, AlertTriangle, Shield, AlertCircle } from "lucide-react";

const DATASETS = {
  HIGH: {
    label: "High Risk",
    color: "text-red-400",
    border: "border-red-500/30",
    bg: "bg-red-500/10",
    icon: AlertTriangle,
    keywords: [
      "otp", "share otp", "send otp", "account blocked", "arrested", "arrest",
      "fir", "cyber crime", "police action", "rbi", "trai", "income tax",
      "transfer money", "send money", "pay now", "safe account", "do not tell",
      "aadhaar blocked", "sim blocked", "court notice", "warrant", "immediately"
    ],
    phrases: [
      "your bank account is blocked",
      "share your otp immediately",
      "transfer to rbi safe account",
      "you will be arrested",
      "an fir has been filed",
      "do not tell your family",
      "pay or face arrest",
      "your aadhaar has been misused",
    ],
    weights: { "OTP request": 40, "Urgency": 20, "Account blocked": 35, "Click link": 30, "Payment request": 50, "Arrest threat": 45 }
  },
  MEDIUM: {
    label: "Medium Risk",
    color: "text-amber-400",
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    icon: AlertCircle,
    keywords: [
      "click the link", "verify your account", "suspicious activity", "limited time offer",
      "claim your prize", "you have won", "loan approved", "quick loan", "refund processing",
      "update your information", "investment opportunity", "guaranteed returns"
    ],
    phrases: [
      "click on this link to verify",
      "your account shows suspicious activity",
      "you have been selected for a reward",
      "limited time investment opportunity",
    ],
    weights: { "Suspicious link": 25, "Urgency": 15, "Prize claim": 20, "Investment fraud": 30 }
  },
  LOW: {
    label: "Low Risk",
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    icon: Shield,
    keywords: [
      "please verify", "kindly confirm", "update your profile", "routine check",
      "survey", "feedback required", "delivery pending", "promotional offer",
      "appointment reminder", "missed call"
    ],
    phrases: [
      "please verify your mobile number",
      "update your email address",
      "you have a pending delivery",
      "we have a special offer for you",
    ],
    weights: { "Data harvest": 10, "Fake delivery": 15, "Survey scam": 10 }
  }
};

export default function DatasetScreen() {
  const [activeTab, setActiveTab] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [search, setSearch] = useState("");

  const ds = DATASETS[activeTab];
  const filteredKw = ds.keywords.filter(k => k.includes(search.toLowerCase()));
  const filteredPh = ds.phrases.filter(p => p.includes(search.toLowerCase()));

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-6 flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
          <Database className="w-6 h-6 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Dataset Manager</h2>
          <p className="text-sm text-slate-400">View and explore the scam keyword datasets powering the AI engine</p>
        </div>
      </div>

      {/* Risk Level Tabs */}
      <div className="glass-card rounded-2xl p-1 flex gap-1 w-fit">
        {(["HIGH", "MEDIUM", "LOW"] as const).map((l) => {
          const d = DATASETS[l];
          return (
            <button key={l} onClick={() => setActiveTab(l)}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2
                ${activeTab === l ? `${d.bg} ${d.color} border ${d.border}` : "text-slate-500 hover:text-slate-300"}`}>
              <d.icon className="w-3.5 h-3.5" />
              {d.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search keywords or phrases..."
          className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Keywords Tag Cloud */}
        <div className="glass-card rounded-3xl p-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
            Keywords <span className="text-slate-600 font-normal">({filteredKw.length})</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {filteredKw.map((kw, i) => (
              <motion.span key={kw} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}
                className={`text-xs font-mono px-3 py-1.5 rounded-full border ${ds.bg} ${ds.color} ${ds.border}`}>
                {kw}
              </motion.span>
            ))}
            {filteredKw.length === 0 && <p className="text-sm text-slate-600">No matches.</p>}
          </div>
        </div>

        {/* Scam Phrases */}
        <div className="glass-card rounded-3xl p-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
            Scam Phrases <span className="text-slate-600 font-normal">({filteredPh.length})</span>
          </p>
          <div className="flex flex-col gap-2">
            {filteredPh.map((ph, i) => (
              <motion.div key={ph} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className={`px-4 py-3 rounded-xl border text-sm ${ds.bg} ${ds.border} ${ds.color}`}>
                "{ph}"
              </motion.div>
            ))}
            {filteredPh.length === 0 && <p className="text-sm text-slate-600">No matches.</p>}
          </div>
        </div>
      </div>

      {/* Weight Table */}
      <div className="glass-card rounded-3xl p-6">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Signal Weights</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(ds.weights).map(([signal, weight]) => (
            <div key={signal} className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/40 border border-slate-700/30">
              <span className="text-xs text-slate-400">{signal}</span>
              <div className="flex items-center gap-1">
                <span className={`text-xl font-bold font-orbitron ${ds.color}`}>+{weight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
