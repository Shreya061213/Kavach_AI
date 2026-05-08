"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, ShieldAlert, AlertTriangle, Loader2, BrainCircuit, CheckCircle } from "lucide-react";

interface AIReport {
  severity: string;
  confirmed_type: string;
  key_indicators: string[];
  advisory: string;
  report_to: string;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: "text-red-400 bg-red-500/10 border-red-500/30",
  high:     "text-orange-400 bg-orange-500/10 border-orange-500/30",
  medium:   "text-amber-400 bg-amber-500/10 border-amber-500/30",
  low:      "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
};

export default function ReportScreen() {
  const [scamType, setScamType] = useState("SMS Scam");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [description, setDescription] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [aiReport, setAiReport] = useState<AIReport | null>(null);

  const handleAnalyze = async () => {
    if (!description.trim()) return;
    setIsAnalyzing(true);
    setAiReport(null);
    try {
      const res = await fetch("/api/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, type: scamType }),
      });
      const data = await res.json();
      setAiReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 4000);
    }, 1500);
  };

  const severityClass = aiReport ? SEVERITY_COLORS[aiReport.severity] ?? SEVERITY_COLORS.medium : "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full pb-20 md:pb-0">

      {/* Left Column: Form */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Report a Scam</h2>
            <p className="text-sm text-slate-400">AI-powered analysis before you submit</p>
          </div>
        </div>

        <motion.form
          onSubmit={handleSubmit}
          className="glass-card rounded-3xl p-6 md:p-8 flex flex-col gap-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Type</label>
            <select
              value={scamType}
              onChange={(e) => setScamType(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 appearance-none"
            >
              <option>SMS Scam</option>
              <option>Voice Clone / Vishing</option>
              <option>WhatsApp Fraud</option>
              <option>Malicious Link</option>
              <option>Digital Arrest Fraud</option>
              <option>OTP Theft</option>
              <option>Fake e-Challan</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-XXXXXXXXXX"
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">State</label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 appearance-none"
            >
              <option>Maharashtra</option><option>Delhi</option><option>Karnataka</option>
              <option>Tamil Nadu</option><option>Uttar Pradesh</option><option>Gujarat</option>
              <option>West Bengal</option><option>Rajasthan</option><option>Other</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what happened..."
              className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 resize-none"
            />
          </div>

          {/* AI Analyse button */}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!description.trim() || isAnalyzing}
            className="w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analysing with Cerebras AI...</>
            ) : (
              <><BrainCircuit className="w-4 h-4" /> Analyse with AI</>
            )}
          </button>

          <button
            type="submit"
            disabled={isSubmitting || isSuccess}
            className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2
              ${isSuccess ? "bg-emerald-500 text-white" : "bg-indigo-500 hover:bg-indigo-400 text-white active:scale-[0.98]"}`}
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
            ) : isSuccess ? (
              <><CheckCircle className="w-4 h-4" /> Report Submitted Successfully</>
            ) : (
              <><Send className="w-4 h-4" /> Submit Report</>
            )}
          </button>
        </motion.form>
      </div>

      {/* Right Column: AI Analysis result */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <AnimatePresence mode="wait">
          {!aiReport && !isAnalyzing && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[260px]"
            >
              <BrainCircuit className="w-12 h-12 text-slate-600" />
              <p className="text-sm text-slate-500">
                Fill in the description and click <span className="text-indigo-400 font-semibold">Analyse with AI</span> to get an instant Cerebras-powered threat assessment before submitting.
              </p>
            </motion.div>
          )}

          {isAnalyzing && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center gap-4 min-h-[260px]"
            >
              <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
              <p className="text-sm text-slate-400 text-center">Cerebras Llama 3.3 70B is analysing your report...</p>
            </motion.div>
          )}

          {aiReport && !isAnalyzing && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4"
            >
              {/* Severity Badge */}
              <div className={`glass-card rounded-2xl p-5 border ${severityClass}`}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-70">AI Threat Assessment</p>
                  <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${severityClass}`}>
                    {aiReport.severity}
                  </span>
                </div>
                <p className="text-base font-bold text-white mb-1">{aiReport.confirmed_type}</p>
                <p className="text-xs text-slate-400">Report to: <span className="text-cyan-400 font-semibold">{aiReport.report_to}</span></p>
              </div>

              {/* Key Indicators */}
              <div className="glass-card rounded-2xl p-5">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Key Red Flags Detected</p>
                <ul className="flex flex-col gap-2">
                  {aiReport.key_indicators.map((ind, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                      {ind}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Advisory */}
              <div className="glass-card rounded-2xl p-5 border border-indigo-500/20">
                <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">AI Advisory</p>
                <p className="text-sm text-slate-300 leading-relaxed">{aiReport.advisory}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
