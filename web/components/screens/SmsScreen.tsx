"use client";
import { motion, AnimatePresence } from "framer-motion";
import ThreatCard from "@/components/ThreatCard";
import ThreatMeter from "@/components/ThreatMeter";
import { useShieldStore } from "@/lib/store";
import { getThreatColor } from "@/lib/utils";
import { TACTIC_INFO } from "@/lib/mockData";
import { MessageSquareWarning, ShieldCheck, CheckCircle2, ChevronRight, Fingerprint, Search, AlertTriangle, BrainCircuit, X, ExternalLink, ShieldAlert } from "lucide-react";
import { useState, useEffect } from "react";

const QUICK_PASTES = [
  { label: "E-Challan Scam", text: "ALERT: Your vehicle DL-3CAU-7821 has a pending e-challan of ₹2,500. Pay immediately: http://echallan-pay.xyz/verify" },
  { label: "Banking Phish",  text: "Dear Customer, your SBI account XXXX4521 will be blocked today! Update KYC: http://sbi-kyc-update.com/verify" },
  { label: "OTP Fraud",      text: "Your Paytm cashback of ₹5,000 is ready! Share OTP 847291 to claim. Expires in 10 minutes!" },
];

export default function SmsScreen() {
  const { smsThreats, smsInput, setSmsInput, smsAnalysisResult, isAnalyzingSms, analyzeSms } = useShieldStore();
  const [blockedUrl, setBlockedUrl] = useState<string | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  
  const score = smsAnalysisResult ? smsAnalysisResult.threat_score : 0;
  const statusColor = smsAnalysisResult ? getThreatColor(score) : "#0ea5e9";

  const handleLinkClick = (url: string) => {
    setBlockedUrl(url);
    setShowWarning(true);
    // Auto-hide warning after 4s
    setTimeout(() => setShowWarning(false), 4000);
  };

  const urlRegex = /(https?:\/\/[^\s]+)/g;

  const LinkifiedText = ({ text }: { text: string }) => {
    if (!text) return null;
    const parts = text.split(urlRegex);
    
    return (
      <div className="text-sm leading-relaxed text-slate-300">
        {parts.map((part, i) => {
          if (part.match(urlRegex)) {
            return (
              <span 
                key={i}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleLinkClick(part);
                }}
                className="text-cyan-400 underline cursor-pointer hover:text-cyan-300 transition-all hover:shadow-[0_0_12px_rgba(34,211,238,0.4)] relative group inline-block font-mono"
              >
                {part}
                <motion.span 
                  initial={{ opacity: 0, y: 10 }}
                  whileHover={{ opacity: 1, y: 0 }}
                  className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-2xl z-50 flex items-center gap-2 whitespace-nowrap"
                >
                  <ShieldAlert className="w-3 h-3 text-red-500" />
                  Suspicious Link Detected
                </motion.span>
                <motion.span 
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-cyan-400/5 rounded blur-sm pointer-events-none"
                />
              </span>
            );
          }
          return part;
        })}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
      
      {/* Left Column: Input & Controls */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <MessageSquareWarning className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Message Intelligence</h2>
            <p className="text-sm text-slate-400">Deep scanning for phishing and coercion</p>
          </div>
        </div>

        {/* Input Card */}
        <div className="glass-card rounded-3xl p-6 flex flex-col gap-5">
          <div className="relative">
            <textarea
              value={smsInput}
              onChange={(e) => setSmsInput(e.target.value)}
              placeholder="Paste suspicious text message, email, or URL here..."
              rows={5}
              className="w-full resize-none rounded-2xl p-5 text-sm outline-none bg-slate-900/60 border border-slate-700/50 text-slate-200 placeholder:text-slate-500 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all shadow-inner"
            />
            <Search className="absolute top-5 right-5 w-4 h-4 text-slate-500" />
          </div>

          {/* Live Scanner Preview */}
          <AnimatePresence>
            {smsInput.trim() && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/50 border-l-4 border-l-cyan-500/50"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">AI Link Scanner Active</p>
                  </div>
                  {smsInput.match(urlRegex) && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">
                      PHISHING LINK DETECTED
                    </span>
                  )}
                </div>
                <LinkifiedText text={smsInput} />
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <p className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Quick Testing Scenarios</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PASTES.map((q) => (
                <button 
                  key={q.label} 
                  onClick={() => setSmsInput(q.text)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <motion.button 
            onClick={analyzeSms} 
            disabled={isAnalyzingSms || !smsInput.trim()}
            className="w-full py-4 mt-2 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg overflow-hidden relative group"
            style={{ 
              backgroundColor: isAnalyzingSms ? "#1e293b" : "#06b6d4",
              color: isAnalyzingSms ? "#94a3b8" : "#ffffff",
            }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            {isAnalyzingSms && (
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ["-100%", "200%"] }} 
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} 
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isAnalyzingSms ? (
                <>
                  <Fingerprint className="w-4 h-4 animate-pulse" />
                  Running Neural Analysis...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Analyze Threat
                </>
              )}
            </span>
          </motion.button>
        </div>

      </div>

      {/* Right Column: Analysis Results */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        <AnimatePresence mode="wait">
          {!smsAnalysisResult ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="h-full glass-card rounded-3xl p-12 flex flex-col items-center justify-center text-center border-dashed"
            >
              <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6 border border-slate-700">
                <ShieldCheck className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-300 mb-2">Ready for Analysis</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Paste any suspicious message into the analyzer to instantly check for phishing links, financial coercion, and spoofed authorities.
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="glass-card rounded-3xl overflow-hidden relative"
              style={{ border: `1px solid ${statusColor}40` }}
            >
              {/* Colored top bar */}
              <div className="h-2 w-full" style={{ backgroundColor: statusColor }} />
              
              <div className="p-8">
                {/* Score Header */}
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Threat Assessment</p>
                    <div className="flex items-center gap-3">
                      <h3 className="font-orbitron font-black text-5xl" style={{ color: statusColor }}>
                        {score}
                      </h3>
                      <span className="text-xl text-slate-500 font-bold">/100</span>
                    </div>
                  </div>
                  <div className="w-32 hidden sm:block">
                     <ThreatMeter score={score} compact />
                  </div>
                </div>

                {/* Status Alert */}
                <div 
                  className="flex items-center gap-3 p-4 rounded-2xl mb-8 border"
                  style={{ 
                    backgroundColor: `${statusColor}10`, 
                    borderColor: `${statusColor}30`,
                    boxShadow: `0 0 20px ${statusColor}10`
                  }}
                >
                  {smsAnalysisResult.is_safe ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                  )}
                  <p className="text-sm font-bold" style={{ color: smsAnalysisResult.is_safe ? "#34d399" : "#ef4444" }}>
                    {smsAnalysisResult.is_safe ? "No immediate threats detected in this message." : "HIGH RISK — Malicious intent and manipulation detected."}
                  </p>
                </div>

                {/* AI Explanation */}
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4 text-cyan-400" />
                    AI Reasoning
                  </h4>
                  <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-700/50">
                    <p className="text-sm leading-relaxed text-slate-300">
                      {smsAnalysisResult.ai_analysis}
                    </p>
                  </div>
                </div>

                {/* Tactic Tags */}
                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">Identified Attack Vectors</h4>
                  <div className="flex flex-wrap gap-2">
                    {smsAnalysisResult.manipulation_tactics.length > 0 ? (
                      smsAnalysisResult.manipulation_tactics.map((tactic) => {
                        const tc = TACTIC_INFO[tactic]?.color ?? "#94a3b8";
                        return (
                          <div 
                            key={tactic} 
                            className="px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5" 
                            style={{ backgroundColor: `${tc}15`, borderColor: `${tc}40`, color: tc }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tc }} />
                            {tactic}
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-sm text-slate-500">None detected</span>
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Recent Threat Logs underneath */}
        {smsThreats.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-cyan-400" />
              Scanned History
            </h3>
            <div className="flex flex-col gap-3 relative">
              <AnimatePresence initial={false}>
                {smsThreats.slice(0, 5).map((t, i) => (
                  <motion.div 
                    key={t.id} 
                    initial={{ opacity: 0, y: -20, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                    className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer flex justify-between items-center overflow-hidden"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: getThreatColor(t.threat_score) }} />
                      <p className="text-xs font-mono text-slate-400 truncate max-w-[200px] sm:max-w-[400px]">
                        {t.message}
                      </p>
                    </div>
                    <span className="text-xs font-bold flex-shrink-0" style={{ color: getThreatColor(t.threat_score) }}>{t.threat_score}/100</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

      </div>

      {/* Global Warning Popup */}
      <AnimatePresence>
        {showWarning && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 50, x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.9, y: 50, x: "-50%" }}
            className="fixed bottom-12 left-1/2 z-[100] bg-slate-950/90 border-2 border-red-500/50 p-6 rounded-3xl flex items-center gap-5 shadow-[0_0_50px_rgba(239,68,68,0.4)] backdrop-blur-xl min-w-[320px] max-w-md"
          >
            <motion.div 
              animate={{ x: [-3, 3, -3, 3, 0] }}
              transition={{ repeat: Infinity, duration: 0.15 }}
              className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center shrink-0 border border-red-500/40"
            >
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </motion.div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-red-400 font-black text-sm tracking-wide mb-1 uppercase">Malicious URL Intercepted</h4>
              <p className="text-red-200/70 text-[11px] leading-relaxed mb-2">ShieldSense AI has blocked navigation to this domain to prevent credential theft.</p>
              <p className="text-red-500/60 text-[10px] font-mono truncate bg-red-900/10 p-1 rounded">
                {blockedUrl}
              </p>
            </div>

            <button 
              onClick={() => setShowWarning(false)} 
              className="w-8 h-8 rounded-full hover:bg-red-500/20 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5 text-red-400" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
