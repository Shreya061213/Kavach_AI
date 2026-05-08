"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MicOff, Upload, AlertTriangle, Shield,
  Loader2, X, Zap, Brain, Radio
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────
interface RiskResult {
  transcript: string;
  matched_keywords: string[];
  keyword_highlights: { keyword: string; start: number; end: number }[];
  risk_score: number;
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  confidence: number;
  scam_types: string[];
  reasons: string[];
  breakdown: Record<string, number>;
  semantic_matches?: { phrase: string; similarity: number }[];
}

// ── Scam type badge colors ─────────────────────────────────────────────
const SCAM_COLORS: Record<string, string> = {
  "Banking Scam":     "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "UPI Scam":         "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "Lottery Scam":     "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  "Fake Police Scam": "bg-red-500/20 text-red-300 border-red-500/30",
  "Loan Scam":        "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "AI Voice Scam":    "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  "OTP Scam":         "bg-pink-500/20 text-pink-300 border-pink-500/30",
  "Phishing":         "bg-rose-500/20 text-rose-300 border-rose-500/30",
  "Unknown":          "bg-slate-500/20 text-slate-300 border-slate-500/30",
};

const RISK_COLOR = {
  LOW:    { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30", glow: "shadow-emerald-500/20" },
  MEDIUM: { text: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/30",   glow: "shadow-amber-500/20" },
  HIGH:   { text: "text-red-400",     bg: "bg-red-500/10",     border: "border-red-500/30",     glow: "shadow-red-500/20" },
};

// ── Highlighted Transcript ─────────────────────────────────────────────
function HighlightedTranscript({ text, highlights }: { text: string; highlights: { start: number; end: number; keyword: string }[] }) {
  if (!highlights.length) return <p className="text-sm text-slate-300 leading-relaxed">{text}</p>;

  const parts: { str: string; highlight: boolean; keyword?: string }[] = [];
  let lastIdx = 0;
  const sorted = [...highlights].sort((a, b) => a.start - b.start);

  for (const h of sorted) {
    if (h.start > lastIdx) parts.push({ str: text.slice(lastIdx, h.start), highlight: false });
    parts.push({ str: text.slice(h.start, h.end), highlight: true, keyword: h.keyword });
    lastIdx = h.end;
  }
  if (lastIdx < text.length) parts.push({ str: text.slice(lastIdx), highlight: false });

  return (
    <p className="text-sm text-slate-300 leading-relaxed">
      {parts.map((p, i) =>
        p.highlight ? (
          <mark key={i} className="bg-red-500/30 text-red-200 rounded px-0.5 font-semibold" title={p.keyword}>
            {p.str}
          </mark>
        ) : <span key={i}>{p.str}</span>
      )}
    </p>
  );
}

// ── Risk Meter ────────────────────────────────────────────────────────
function RiskMeter({ score, level }: { score: number; level: string }) {
  const c = RISK_COLOR[level as keyof typeof RISK_COLOR] ?? RISK_COLOR.LOW;
  const pct = score;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Circular gauge */}
      <div className="relative w-40 h-40">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none"
            stroke={level === "HIGH" ? "#ef4444" : level === "MEDIUM" ? "#f59e0b" : "#10b981"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={264}
            initial={{ strokeDashoffset: 264 }}
            animate={{ strokeDashoffset: 264 - (264 * pct) / 100 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={`text-4xl font-orbitron font-bold ${c.text}`}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-xs text-slate-500 font-mono">/ 100</span>
        </div>
      </div>

      {/* Level badge */}
      <motion.div
        className={`px-6 py-2 rounded-full text-sm font-bold tracking-widest uppercase border ${c.text} ${c.bg} ${c.border} shadow-lg ${c.glow}`}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.8 }}
      >
        {level} RISK
      </motion.div>
    </div>
  );
}

// ── Waveform ──────────────────────────────────────────────────────────
function WaveformBars({ isActive }: { isActive: boolean }) {
  const bars = Array.from({ length: 32 });
  return (
    <div className="flex items-center justify-center gap-0.5 h-12">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-cyan-400"
          animate={isActive ? {
            height: [4, Math.random() * 40 + 6, 4],
            opacity: [0.4, 1, 0.4],
          } : { height: 4, opacity: 0.2 }}
          transition={isActive ? {
            duration: 0.4 + Math.random() * 0.4,
            repeat: Infinity,
            delay: i * 0.02,
          } : { duration: 0.3 }}
        />
      ))}
    </div>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────
export default function VoiceAnalysisScreen() {
  const [mode, setMode] = useState<"idle" | "recording" | "analyzing" | "done">("idle");
  const [inputMode, setInputMode] = useState<"mic" | "text" | "upload">("text");
  const [textInput, setTextInput] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [result, setResult] = useState<RiskResult | null>(null);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // ── Call Cerebras directly via our Next.js proxy ──────────────────
  const callCerebras = useCallback(async (text: string) => {
    const res = await fetch("/api/analyze-transcript", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Cerebras API failed");
    return data as RiskResult;
  }, []);

  const analyzeText = useCallback(async (text: string) => {
    setMode("analyzing");
    setError("");
    try {
      const data = await callCerebras(text);
      setResult(data);
      setMode("done");
    } catch (e: any) {
      setError(e.message ?? "Analysis failed");
      setMode("idle");
    }
  }, [callCerebras]);

  const analyzeFile = useCallback(async (file: File) => {
    // Switch to mic mode and tell user to use microphone instead
    setInputMode("mic");
    setError(`ℹ️ Audio file detected. Use the ‹ Microphone › tab to speak your message live — Cerebras AI will analyse it instantly.`);
  }, []);

  // ── Web Speech API ──────────────────────────
  const startMic = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Your browser does not support speech recognition. Please use Chrome or Edge.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    setLiveTranscript("");
    setMode("recording");
    setError("");
    setResult(null);

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      setLiveTranscript((prev) => (prev + " " + final).trim() || interim);
    };

    recognition.onerror = (e: any) => {
      setError(`Microphone error: ${e.error}. Please allow microphone access.`);
      setMode("idle");
    };

    recognition.onend = () => {
      if (mode === "recording") setMode("idle");
    };

    recognition.start();
    recognitionRef.current = recognition;
  }, [mode]);

  const stopMicAndAnalyze = useCallback(() => {
    recognitionRef.current?.stop();
    const transcript = liveTranscript.trim();
    if (!transcript) {
      setMode("idle");
      setError("No speech detected. Please try again.");
      return;
    }
    analyzeText(transcript);
  }, [liveTranscript, analyzeText]);

  // Cleanup on unmount
  useEffect(() => () => { recognitionRef.current?.stop(); }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) analyzeFile(file);
  };

  const rc = result ? RISK_COLOR[result.risk_level] : null;

  return (
    <div className="max-w-7xl mx-auto pb-24 md:pb-6">

      {/* ── Header ── */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
          <Brain className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">AI Voice Risk Analyzer</h2>
          <p className="text-sm text-slate-400">Real-time scam detection · Semantic AI matching · Explainable results</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ── Left: Input Panel ── */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* Mode Tabs */}
          <div className="glass-card rounded-2xl p-1 flex gap-1">
            {(["mic", "text", "upload"] as const).map((m) => (
              <button key={m} onClick={() => { setInputMode(m); setError(""); }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5
                  ${inputMode === m ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "text-slate-500 hover:text-slate-300"}`}>
                {m === "mic" && <Mic className="w-3 h-3" />}
                {m === "upload" && <Upload className="w-3 h-3" />}
                {m === "mic" ? "Microphone" : m === "text" ? "Paste Text" : "Upload"}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="glass-card rounded-3xl p-6 flex flex-col gap-4">

            {/* ── MICROPHONE MODE ── */}
            {inputMode === "mic" && (
              <div className="flex flex-col items-center gap-5 py-4">
                <WaveformBars isActive={mode === "recording"} />

                {/* Live transcript display */}
                <div className="w-full min-h-[80px] bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-300">
                  {liveTranscript || <span className="text-slate-600">Speak now — transcript will appear here...</span>}
                </div>

                <div className="flex gap-3 w-full">
                  {mode !== "recording" ? (
                    <button onClick={startMic}
                      className="flex-1 py-4 rounded-2xl bg-red-500 hover:bg-red-400 text-white font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                      <Mic className="w-4 h-4" /> Start Recording
                    </button>
                  ) : (
                    <button onClick={stopMicAndAnalyze}
                      className="flex-1 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 active:scale-[0.98] animate-pulse">
                      <Radio className="w-4 h-4" /> Stop &amp; Analyse
                    </button>
                  )}
                  {liveTranscript && mode !== "recording" && (
                    <button onClick={() => analyzeText(liveTranscript)}
                      className="flex-1 py-4 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                      <Zap className="w-4 h-4" /> Re-analyse
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-slate-600 text-center">
                  Uses your browser&apos;s built-in speech recognition (Chrome/Edge). Allow microphone access when prompted.
                </p>
              </div>
            )}

            {/* ── TEXT MODE ── */}
            {inputMode === "text" && (
              <>
                <WaveformBars isActive={mode === "analyzing"} />
                <textarea
                  rows={7}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Paste a suspicious message or transcript here..."
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-cyan-500/50 resize-none placeholder:text-slate-600"
                />
                <button
                  onClick={() => analyzeText(textInput)}
                  disabled={!textInput.trim() || mode === "analyzing"}
                  className="w-full py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold text-sm tracking-wide disabled:opacity-40 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  {mode === "analyzing" ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Analysing...</>
                  ) : (
                    <><Zap className="w-4 h-4" /> Analyse Risk</>
                  )}
                </button>
              </>
            )}

            {inputMode === "upload" && (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={`flex flex-col items-center justify-center gap-4 min-h-[220px] rounded-2xl border-2 border-dashed cursor-pointer transition-all
                  ${dragOver ? "border-cyan-400 bg-cyan-500/10" : "border-slate-700 hover:border-slate-600"}`}
              >
                <Upload className={`w-10 h-10 ${dragOver ? "text-cyan-400" : "text-slate-600"}`} />
                <p className="text-sm text-slate-400 text-center">
                  Drag & drop an audio file<br />
                  <span className="text-xs text-slate-600">WAV · MP3 · M4A · OGG · WebM</span>
                </p>
                <input ref={fileRef} type="file" accept=".wav,.mp3,.m4a,.ogg,.webm" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) analyzeFile(f); }} />
              </div>
            )}
          </div>

          {/* Quick Samples */}
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Quick Test Samples</p>
            <div className="flex flex-col gap-2">
              {[
                { label: "HIGH — Bank OTP Scam", text: "Your SBI account is blocked. Share OTP immediately to unlock your account or face legal action." },
                { label: "MEDIUM — Phishing Link", text: "Congratulations! You have won a prize. Click the link to claim your reward before it expires." },
                { label: "LOW — Suspicious", text: "Please verify your mobile number by clicking the link sent to your email." },
              ].map((s) => (
                <button key={s.label} onClick={() => { setTextInput(s.text); setInputMode("text"); }}
                  className="text-left p-3 rounded-xl bg-slate-800/40 border border-slate-700/30 hover:border-slate-600 transition-all">
                  <p className="text-xs font-bold text-slate-400 mb-1">{s.label}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{s.text}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className={`p-4 rounded-2xl text-sm flex gap-2 ${
              error.startsWith("ℹ️")
                ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-300"
                : "bg-red-500/10 border border-red-500/20 text-red-300"
            }`}>
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}
        </div>

        {/* ── Right: Results Panel ── */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {mode === "idle" && !result && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center text-center min-h-[500px] gap-6">
                <Shield className="w-16 h-16 text-slate-700" />
                <p className="text-slate-500 text-sm max-w-xs">
                  Paste a message or upload audio to run the AI risk detection pipeline.
                </p>
              </motion.div>
            )}

            {mode === "analyzing" && (
              <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="glass-card rounded-3xl p-12 flex flex-col items-center justify-center text-center min-h-[500px] gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-2 border-cyan-500/30 animate-ping absolute inset-0 m-auto" />
                  <div className="w-24 h-24 rounded-full border border-cyan-500/50 flex items-center justify-center relative">
                    <Brain className="w-10 h-10 text-cyan-400 animate-pulse" />
                  </div>
                </div>
                <div>
                  <p className="text-white font-bold mb-2">AI Analyzing...</p>
                  <p className="text-slate-400 text-sm">Running NLP pipeline · Semantic matching · Scoring engine</p>
                </div>
              </motion.div>
            )}

            {mode === "done" && result && (
              <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-5">

                {/* Risk Meter Card */}
                <div className={`glass-card rounded-3xl p-8 border ${rc?.border} flex flex-col sm:flex-row items-center gap-8`}>
                  <RiskMeter score={result.risk_score} level={result.risk_level} />
                  <div className="flex-1 flex flex-col gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Confidence</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div className={`h-full rounded-full ${result.risk_level === "HIGH" ? "bg-red-400" : result.risk_level === "MEDIUM" ? "bg-amber-400" : "bg-emerald-400"}`}
                            initial={{ width: 0 }} animate={{ width: `${result.confidence}%` }} transition={{ duration: 1 }} />
                        </div>
                        <span className={`text-sm font-bold font-mono ${rc?.text}`}>{result.confidence}%</span>
                      </div>
                    </div>

                    {/* Scam Type Badges */}
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Detected Scam Types</p>
                      <div className="flex flex-wrap gap-2">
                        {result.scam_types.map((t) => (
                          <span key={t} className={`text-xs font-bold px-3 py-1 rounded-full border ${SCAM_COLORS[t] ?? SCAM_COLORS["Unknown"]}`}>{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transcript with Highlights */}
                <div className="glass-card rounded-3xl p-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Transcript · Keyword Highlights</p>
                  <HighlightedTranscript text={result.transcript} highlights={result.keyword_highlights} />
                  {result.matched_keywords.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.matched_keywords.slice(0, 10).map((kw) => (
                        <span key={kw} className="text-[10px] px-2 py-0.5 rounded bg-red-500/15 border border-red-500/20 text-red-300 font-mono">{kw}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reasons */}
                <div className="glass-card rounded-3xl p-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">AI Explanations</p>
                  <ul className="flex flex-col gap-3">
                    {result.reasons.map((r, i) => (
                      <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3">
                        <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${result.risk_level === "HIGH" ? "text-red-400" : "text-amber-400"}`} />
                        <span className="text-sm text-slate-300">{r}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Score Breakdown */}
                {Object.keys(result.breakdown).length > 0 && (
                  <div className="glass-card rounded-3xl p-6">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Score Breakdown</p>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(result.breakdown).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40">
                          <span className="text-xs text-slate-400 capitalize">{k.replace(/_/g, " ")}</span>
                          <span className="text-sm font-bold text-white font-mono">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reset */}
                <button onClick={() => { setResult(null); setMode("idle"); setTextInput(""); }}
                  className="w-full py-3 rounded-2xl text-sm text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600 transition-all flex items-center justify-center gap-2">
                  <X className="w-4 h-4" /> Clear & Analyse Again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
