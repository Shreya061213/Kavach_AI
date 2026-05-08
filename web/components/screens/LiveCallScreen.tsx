"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, PhoneOff, Shield, AlertTriangle, Mic, Radio, Brain, Zap, X, Volume2, VolumeX, Settings, Activity } from "lucide-react";

// ── Scam call scripts ──────────────────────────────────────────────────
const CALL_SCRIPTS = [
  {
    caller: "Mumbai Cyber Crime Cell",
    phone: "+91-98765-43210",
    avatar: "MCC",
    color: "#ef4444",
    words: ["Hello,","this","is","Inspector","Sharma","from","Delhi","Cyber","Crime","Cell.","We","have","detected","illegal","transactions","linked","to","your","Aadhaar","number.","An","FIR","has","been","filed.","You","face","arrest","within","2","hours","unless","you","transfer","₹2,50,000","to","our","RBI","Safe","Account","immediately.","Do","NOT","tell","your","family."],
    scam_type: "Fake Police Scam",
    risk_score: 96,
  },
  {
    caller: "SBI Customer Care",
    phone: "+91-88990-11223",
    avatar: "SBI",
    color: "#3b82f6",
    words: ["Dear","customer,","your","SBI","account","XXXX4521","will","be","blocked","today!","Update","KYC","immediately.","Share","your","OTP","now","to","continue","banking","services.","This","is","urgent.","Your","account","will","be","permanently","closed","if","you","do","not","act","now."],
    scam_type: "Banking Scam",
    risk_score: 94,
  },
  {
    caller: "TRAI Official",
    phone: "+91-77889-99000",
    avatar: "TR",
    color: "#8b5cf6",
    words: ["Your","mobile","number","is","scheduled","for","disconnection","in","2","hours","due","to","illegal","activities.","Press","1","to","speak","with","our","officer.","You","must","send","OTP","verification","to","our","team","or","your","SIM","will","be","blocked","permanently."],
    scam_type: "TRAI Impersonation",
    risk_score: 89,
  }
];

const HIGH_RISK_WORDS = new Set([
  "arrest","fir","otp","share","immediately","blocked","transfer","illegal",
  "aadhaar","safe account","do not tell","kyc","legal action","disconnection","permanently","urgent"
]);

const RISK_WEIGHTS: Record<string, number> = {
  "otp": 40, "share": 20, "immediately": 20, "arrest": 45, "fir": 40,
  "blocked": 35, "transfer": 50, "illegal": 25, "do not tell": 40,
  "kyc": 30, "legal action": 35, "disconnection": 25, "safe account": 45
};

function calcScore(words: string[]): number {
  const text = words.join(" ").toLowerCase();
  let score = 0;
  for (const [kw, weight] of Object.entries(RISK_WEIGHTS)) {
    if (text.includes(kw)) score += weight;
  }
  return Math.min(score, 100);
}

function RiskGauge({ score }: { score: number }) {
  const color = score >= 71 ? "#ef4444" : score >= 31 ? "#f59e0b" : "#10b981";
  const label = score >= 71 ? "HIGH" : score >= 31 ? "MEDIUM" : "LOW";
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <motion.circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={264}
            animate={{ strokeDashoffset: 264 - (264 * score) / 100 }}
            transition={{ duration: 0.6, ease: "easeOut" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold font-mono" style={{ color }}>{score}</span>
          <span className="text-[9px] text-slate-500">/ 100</span>
        </div>
      </div>
      <motion.span className="text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full border"
        style={{ color, borderColor: color + "50", backgroundColor: color + "15" }}
        animate={{ opacity: score > 70 ? [1, 0.6, 1] : 1 }}
        transition={{ duration: 0.8, repeat: score > 70 ? Infinity : 0 }}>
        {label} RISK
      </motion.span>
    </div>
  );
}

function Waveform({ active, color = "#06b6d4" }: { active: boolean; color?: string }) {
  return (
    <div className="flex items-center justify-center gap-0.5 h-8">
      {Array.from({ length: 24 }).map((_, i) => (
        <motion.div key={i} className="w-1 rounded-full" style={{ backgroundColor: color }}
          animate={active ? { height: [3, Math.random() * 28 + 4, 3], opacity: [0.4, 1, 0.4] } : { height: 3, opacity: 0.2 }}
          transition={active ? { duration: 0.3 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.03 } : { duration: 0.3 }} />
      ))}
    </div>
  );
}

// ── Incoming Call Popup ────────────────────────────────────────────────
function IncomingCall({ script, onAccept, onReject, isKnownScam }: {
  script: typeof CALL_SCRIPTS[0];
  onAccept: () => void;
  onReject: () => void;
  isKnownScam: boolean;
}) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.85)", backdropFilter: "blur(20px)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {isKnownScam && (
        <motion.div className="absolute top-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-4"
          initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="bg-red-500/20 border-2 border-red-500/60 rounded-2xl p-4 text-center"
            style={{ boxShadow: "0 0 40px rgba(239,68,68,0.4)" }}>
            <motion.div animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
              <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
            </motion.div>
            <p className="text-red-300 font-black text-lg tracking-wider">⚠ AI WARNING</p>
            <p className="text-red-200 text-sm mt-1">Previously detected as:</p>
            <p className="text-red-400 font-bold text-base">{script.scam_type.toUpperCase()}</p>
            <p className="text-red-300 text-xs mt-1">AI Confidence: 97% · Detected 14× before</p>
          </div>
        </motion.div>
      )}

      <motion.div className="glass-card rounded-3xl p-8 w-full max-w-xs text-center border border-slate-700/50"
        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }}>

        {/* Pulsing avatar */}
        <div className="relative mx-auto mb-6 w-24 h-24">
          {[1, 2, 3].map(i => (
            <motion.div key={i} className="absolute inset-0 rounded-full border"
              style={{ borderColor: script.color + "40" }}
              animate={{ scale: [1, 1.4 + i * 0.3], opacity: [0.6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }} />
          ))}
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold text-white"
            style={{ backgroundColor: script.color + "30", border: `2px solid ${script.color}` }}>
            {script.avatar}
          </div>
        </div>

        <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Incoming Call</p>
        <p className="text-white font-bold text-xl mb-1">{script.caller}</p>
        <p className="text-slate-400 font-mono text-sm mb-2">{script.phone}</p>

        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-slate-500">Ringing...</span>
        </div>

        <div className="flex gap-6 justify-center">
          <button onClick={onReject}
            className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center hover:bg-red-500/40 transition-all active:scale-95">
            <PhoneOff className="w-7 h-7 text-red-400" />
          </button>
          <button onClick={onAccept}
            className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center hover:bg-emerald-500/40 transition-all active:scale-95 animate-bounce">
            <Phone className="w-7 h-7 text-emerald-400" />
          </button>
        </div>
        <p className="text-[10px] text-slate-600 mt-3">Decline &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Accept</p>
      </motion.div>
    </motion.div>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────
export default function LiveCallScreen() {
  const [phase, setPhase] = useState<"idle" | "incoming" | "active" | "ended">("idle");
  const [selectedScript, setSelectedScript] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [spokenWords, setSpokenWords] = useState<string[]>([]);
  const [riskScore, setRiskScore] = useState(0);
  const [flagged, setFlagged] = useState(false);
  const [isFlagging, setIsFlagging] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(0.9);
  
  const timerRef = useRef<any>(null);
  const wordTimerRef = useRef<any>(null);
  const wordIdxRef = useRef(0);
  const lastSpokenIdxRef = useRef(0);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const script = CALL_SCRIPTS[selectedScript];
  const KNOWN_SCAM_PHONES = new Set(["+91-98765-43210", "+91-77889-99000"]);
  const isKnownScam = KNOWN_SCAM_PHONES.has(script.phone);

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const speakText = useCallback((text: string) => {
    if (!synthRef.current || !isVoiceEnabled) return;
    
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice
    utterance.lang = "en-IN";
    utterance.rate = playbackRate;
    
    // Personality based on scam type
    if (script.scam_type.includes("Police")) {
      utterance.pitch = 0.75; // Deeper, authoritative
    } else if (script.scam_type.includes("Banking")) {
      utterance.pitch = 0.95; // More professional
    } else {
      utterance.pitch = 0.85; // Default
    }
    
    utterance.volume = 1;

    const voices = synthRef.current.getVoices();
    const indianVoice = voices.find(v => v.lang.includes("en-IN")) || 
                      voices.find(v => v.name.includes("Google")) || 
                      voices[0];
    
    if (indianVoice) utterance.voice = indianVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  }, [isVoiceEnabled, playbackRate, script.scam_type]);

  // Build full transcript from spoken words
  const transcript = spokenWords.join(" ");
  const riskLevel = riskScore >= 71 ? "HIGH" : riskScore >= 31 ? "MEDIUM" : "LOW";

  const startCall = useCallback(() => {
    setPhase("active");
    setElapsed(0);
    setSpokenWords([]);
    setRiskScore(0);
    setFlagged(false);
    wordIdxRef.current = 0;
    lastSpokenIdxRef.current = 0;

    if (synthRef.current) synthRef.current.cancel();

    // Word-by-word transcript simulation
    const speakNext = () => {
      const idx = wordIdxRef.current;
      if (idx >= script.words.length) return;
      
      wordIdxRef.current = idx + 1;
      
      setSpokenWords(prev => {
        const next = [...prev, script.words[idx]];
        setRiskScore(calcScore(next));

        // Smart Playback: Speak in chunks or when a sentence ends
        const currentWord = script.words[idx];
        const isSentenceEnd = currentWord.endsWith(".") || currentWord.endsWith("!") || currentWord.endsWith("?");
        const wordCount = idx - lastSpokenIdxRef.current + 1;

        if (isSentenceEnd || wordCount >= 6) {
          const chunk = script.words.slice(lastSpokenIdxRef.current, idx + 1).join(" ");
          speakText(chunk);
          lastSpokenIdxRef.current = idx + 1;
        }

        return next;
      });
      
      wordTimerRef.current = setTimeout(speakNext, 300 + Math.random() * 200);
    };
    
    setTimeout(speakNext, 500);

    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
  }, [script, speakText]);

  const endCall = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
    if (synthRef.current) synthRef.current.cancel();
    setIsSpeaking(false);
    setPhase("ended");

    // Auto-flag if HIGH risk
    if (riskScore >= 71 && !flagged) {
      setIsFlagging(true);
      try {
        await fetch("/api/threat-intelligence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: script.phone,
            transcript,
            risk_score: riskScore,
            risk_level: riskLevel,
            scam_type: script.scam_type,
            confidence: Math.min(riskScore + 3, 100),
            reasons: ["Auto-flagged by AI", "Risk threshold exceeded"],
            matched_keywords: spokenWords.filter(w => HIGH_RISK_WORDS.has(w.toLowerCase())),
          }),
        });
        setFlagged(true);
      } catch {}
      setIsFlagging(false);
    }
  }, [riskScore, flagged, script, transcript, riskLevel, spokenWords]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
    if (synthRef.current) synthRef.current.cancel();
  }, []);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="max-w-6xl mx-auto pb-24 md:pb-6">

      {/* ── Header ── */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <Phone className="w-6 h-6 text-red-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Live Call Simulator</h2>
          <p className="text-sm text-slate-400">AI-powered real-time scam interception demo · Auto threat flagging</p>
        </div>
      </div>

      {/* ── IDLE: Script Picker ── */}
      {phase === "idle" && (
        <div className="flex flex-col gap-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Choose a scam scenario to simulate:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CALL_SCRIPTS.map((s, i) => (
              <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedScript(i)}
                className={`glass-card rounded-2xl p-5 text-left border-2 transition-all ${selectedScript === i ? "border-cyan-500/60" : "border-transparent"}`}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold text-white mb-3"
                  style={{ backgroundColor: s.color + "30", border: `1.5px solid ${s.color}` }}>{s.avatar}</div>
                <p className="text-sm font-bold text-white mb-0.5">{s.caller}</p>
                <p className="text-xs text-slate-500 font-mono mb-2">{s.phone}</p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                  {s.scam_type}
                </span>
                {KNOWN_SCAM_PHONES.has(s.phone) && (
                  <p className="text-[10px] text-amber-400 mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Previously flagged number
                  </p>
                )}
              </motion.button>
            ))}
          </div>

          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setPhase("incoming")}
            className="mx-auto flex items-center gap-3 px-10 py-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black text-base tracking-wide shadow-lg shadow-emerald-500/30">
            <Phone className="w-5 h-5" /> Simulate Incoming Call
          </motion.button>
        </div>
      )}

      {/* ── INCOMING: Call popup ── */}
      <AnimatePresence>
        {phase === "incoming" && (
          <IncomingCall script={script} isKnownScam={isKnownScam}
            onAccept={startCall}
            onReject={() => setPhase("idle")} />
        )}
      </AnimatePresence>

      {/* ── ACTIVE: Live call screen ── */}
      {phase === "active" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Call info + controls */}
          <div className="lg:col-span-4 flex flex-col gap-5">

            {/* Caller card */}
            <div className="glass-card rounded-3xl p-6 relative overflow-hidden">
              <motion.div className="absolute inset-0 opacity-10"
                style={{ background: `radial-gradient(circle at 50% 100%, ${script.color}, transparent 70%)` }}
                animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 2, repeat: Infinity }} />
              <div className="relative">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white"
                    style={{ backgroundColor: script.color + "30", border: `2px solid ${script.color}` }}>
                    {script.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-white">{script.caller}</p>
                    <p className="text-xs font-mono text-slate-400">{script.phone}</p>
                  </div>
                </div>
                <Waveform active={phase === "active" || isSpeaking} color={riskScore > 70 ? "#ef4444" : "#06b6d4"} />
                <div className="flex items-center justify-between mt-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Duration</p>
                    <p className="text-xl font-mono font-bold text-white">{fmt(elapsed)}</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/30">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-red-400 uppercase">Live</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Meter */}
            <div className="glass-card rounded-3xl p-6 flex flex-col items-center gap-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">AI Threat Score</p>
              <RiskGauge score={riskScore} />
            </div>

            {/* AI Voice Controls */}
            <div className="glass-card rounded-3xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Voice</span>
                </div>
                <button 
                  onClick={() => {
                    setIsVoiceEnabled(!isVoiceEnabled);
                    if (synthRef.current) synthRef.current.cancel();
                  }}
                  className={`p-1.5 rounded-lg transition-all ${isVoiceEnabled ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800 text-slate-500"}`}
                >
                  {isVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>
              
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase">
                  <span>Playback Speed</span>
                  <span className="font-mono">{playbackRate}x</span>
                </div>
                <input 
                  type="range" min="0.5" max="1.5" step="0.1" 
                  value={playbackRate}
                  onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              {isSpeaking && (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20"
                >
                  <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-cyan-400 uppercase">AI Reconstruction Active</span>
                </motion.div>
              )}
            </div>

            {/* End call */}
            <button onClick={endCall}
              className="w-full py-4 rounded-2xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-500/30 transition-all">
              <PhoneOff className="w-4 h-4" /> End Call
            </button>
          </div>

          {/* Right: Transcript + AI */}
          <div className="lg:col-span-8 flex flex-col gap-5">

            {/* HIGH RISK banner */}
            <AnimatePresence>
              {riskScore >= 71 && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-2xl p-4 border-2 border-red-500/60 bg-red-500/15 flex items-center gap-3"
                  style={{ boxShadow: "0 0 30px rgba(239,68,68,0.3)" }}>
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                  </motion.div>
                  <div>
                    <p className="text-red-300 font-black tracking-wider">⚠ SCAM DETECTED — AI CONFIRMED</p>
                    <p className="text-red-400/80 text-xs">Avoid sharing OTP, bank details, or transferring money</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Live transcript */}
            <div className="glass-card rounded-3xl p-6 flex-1 flex flex-col min-h-[280px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Transcript</p>
                </div>
                {isSpeaking && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-tighter">AI Speaker Active</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map(i => (
                        <motion.div key={i} className="w-1 h-3 bg-cyan-500 rounded-full"
                          animate={{ height: [4, 12, 4] }} transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-wrap gap-1 content-start">
                {spokenWords.map((word, i) => {
                  const isRisky = HIGH_RISK_WORDS.has(word.toLowerCase());
                  return (
                    <motion.span key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                      className={`text-sm px-1.5 py-0.5 rounded ${isRisky
                        ? "bg-red-500/30 text-red-200 font-bold border border-red-500/40"
                        : "text-slate-300"}`}>
                      {word}
                    </motion.span>
                  );
                })}
                {spokenWords.length < script.words.length && (
                  <span className="w-1.5 h-4 bg-cyan-400 animate-pulse inline-block rounded ml-1" />
                )}
              </div>
            </div>

            {/* Detected patterns */}
            <div className="glass-card rounded-3xl p-5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">AI Detected Patterns</p>
              <div className="flex flex-wrap gap-2">
                {riskScore > 10 && <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">Authority Impersonation</span>}
                {riskScore > 25 && <span className="text-xs px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Urgency Tactics</span>}
                {riskScore > 45 && <span className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">Fear Manipulation</span>}
                {riskScore > 60 && <span className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">Financial Coercion</span>}
                {riskScore > 75 && <span className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">Isolation Tactic</span>}
                {riskScore <= 10 && <span className="text-xs text-slate-600">Analysing...</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ENDED: Summary ── */}
      {phase === "ended" && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6 max-w-2xl mx-auto">
          <div className={`glass-card rounded-3xl p-8 border-2 text-center ${riskScore >= 71 ? "border-red-500/50" : "border-amber-500/50"}`}
            style={{ boxShadow: riskScore >= 71 ? "0 0 40px rgba(239,68,68,0.2)" : "none" }}>
            <p className="text-slate-400 text-sm mb-2">Call Analysis Complete</p>
            <p className={`text-3xl font-black mb-4 ${riskScore >= 71 ? "text-red-400" : "text-amber-400"}`}>
              {riskScore >= 71 ? "⚠ AI CONFIRMED SCAM" : "⚡ SUSPICIOUS CALL"}
            </p>
            <div className="flex items-center justify-center gap-6 mb-6">
              <div><p className="text-xs text-slate-500">Risk Score</p><p className="text-2xl font-bold text-white">{riskScore}/100</p></div>
              <div><p className="text-xs text-slate-500">Scam Type</p><p className="text-sm font-bold text-red-300">{script.scam_type}</p></div>
              <div><p className="text-xs text-slate-500">Duration</p><p className="text-sm font-bold text-white">{fmt(elapsed)}</p></div>
            </div>

            {isFlagging && <p className="text-cyan-400 text-sm animate-pulse">Flagging number in threat database...</p>}
            {flagged && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-300 mb-4">
                ✅ {script.phone} auto-flagged as AI_CONFIRMED_SCAM in threat database
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setPhase("idle"); setSpokenWords([]); setRiskScore(0); }}
              className="flex-1 py-4 rounded-2xl bg-slate-800 border border-slate-700 text-slate-300 font-bold text-sm hover:border-slate-600 transition-all flex items-center justify-center gap-2">
              <X className="w-4 h-4" /> New Simulation
            </button>
            <button onClick={() => { setPhase("incoming"); setSpokenWords([]); setRiskScore(0); setElapsed(0); }}
              className="flex-1 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold text-sm transition-all flex items-center justify-center gap-2">
              <Phone className="w-4 h-4" /> Replay Call
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
