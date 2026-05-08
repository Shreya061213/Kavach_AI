"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Waveform from "@/components/Waveform";
import ThreatMeter from "@/components/ThreatMeter";
import { useShieldStore } from "@/lib/store";
import { Mic, Radio, AlertOctagon, BrainCircuit, Activity } from "lucide-react";
import TypewriterText from "@/components/TypewriterText";

export default function DemoScreen() {
  const { demo, startDemo, stopDemo, advanceDemoSegment } = useShieldStore();
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const segTimerRef = useRef<NodeJS.Timeout | null>(null);

  const seg = demo.currentSegment;
  const score = seg?.threat_score ?? 0;
  
  // Refined Premium Colors
  const statusColor = score > 70 ? "#ef4444" : score > 40 ? "#f59e0b" : "#10b981";
  const shadowColor = score > 70 ? "rgba(239, 68, 68, 0.2)" : score > 40 ? "rgba(245, 158, 11, 0.2)" : "rgba(16, 185, 129, 0.2)";

  function handleStart() {
    setElapsed(0);
    startDemo();
    let idx = 0;
    const schedule = () => {
      const segments = demo.allSegments;
      if (idx < segments.length - 1) {
        idx++;
        const delay = segments[idx].time_offset ?? 4000;
        segTimerRef.current = setTimeout(() => {
          advanceDemoSegment();
          schedule();
        }, delay);
      }
    };
    setTimeout(() => { advanceDemoSegment(); schedule(); }, 100);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }

  function handleStop() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (segTimerRef.current) clearTimeout(segTimerRef.current);
    stopDemo();
    setElapsed(0);
  }

  useEffect(() => {
    if (!demo.isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [demo.isRunning]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      
      {/* Left Column: Audio & Voice Clone Analytics */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* Caller Info */}
        <section className="glass-card rounded-3xl p-6 relative overflow-hidden">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 shadow-lg transition-colors duration-500
              ${demo.isRunning ? "bg-red-500/20 border-red-500/50" : "bg-slate-800/50 border-slate-700"}`}>
              <PhoneCallIcon isRunning={demo.isRunning} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {demo.isRunning ? "Mumbai Cyber Crime Cell" : "Waiting for connection"}
              </p>
              <p className="text-xs text-slate-400 font-mono">
                {demo.isRunning ? "+91-11-2345-6789" : "---"}
              </p>
            </div>
          </div>
          
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Call Duration</p>
              <p className="text-2xl font-mono text-white font-bold">
                {demo.isRunning ? `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}` : "00:00"}
              </p>
            </div>
            {demo.isRunning && (
              <motion.div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Spoofed ID</span>
              </motion.div>
            )}
          </div>
        </section>

        {/* Voice Authenticity Meter */}
        <section className="glass-card rounded-3xl p-6 flex-1 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle animated background gradient */}
          {demo.isRunning && (
            <motion.div 
              className="absolute inset-0 opacity-20"
              style={{ background: `radial-gradient(circle at 50% 100%, ${statusColor}, transparent 60%)` }}
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}

          <div className="relative z-10">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-6">
              <BrainCircuit className="w-4 h-4 text-cyan-400" />
              Voice Authenticity Scan
            </h3>
            
            <div className="flex items-end gap-4 mb-8">
              <div className="flex-1">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-2">Deepfake Probability</p>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full rounded-full"
                    style={{ backgroundColor: statusColor }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
              <p className="text-3xl font-orbitron font-bold" style={{ color: statusColor }}>
                {score}%
              </p>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-4 border border-[var(--border-glass)] h-32 flex items-center justify-center overflow-hidden">
               <Waveform
                  intensity={seg?.waveform_intensity ?? 0.1}
                  isActive={demo.isRunning}
                  color={demo.isRunning ? statusColor : "#64748b"}
                  barCount={24}
                  height={60}
                />
            </div>
          </div>

          <div className="mt-6 relative z-10">
            <button
              onClick={demo.isRunning ? handleStop : handleStart}
              className={`w-full py-4 rounded-2xl font-bold text-sm tracking-wide transition-all shadow-lg active:scale-[0.98]
                ${demo.isRunning 
                  ? "bg-slate-800 text-white border border-slate-700 hover:bg-slate-700" 
                  : "bg-cyan-500 text-slate-900 hover:bg-cyan-400 hover:shadow-cyan-500/25"
                }`}
            >
              {demo.isRunning ? "End Simulation" : "Start Live Intercept"}
            </button>
          </div>
        </section>
      </div>

      {/* Right Column: Live Transcript & Analysis */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Threat Level Header */}
        <section className="glass-card rounded-3xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Activity className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Live Threat Analysis</p>
              <p className="text-xs text-slate-400">Monitoring NLP and Psychological Coercion vectors</p>
            </div>
          </div>
          <div className="w-48 hidden sm:block">
             <ThreatMeter score={score} compact />
          </div>
        </section>

        {/* Transcript Engine */}
        <section className="glass-card rounded-3xl p-6 flex-1 flex flex-col overflow-hidden relative">
          <div className="flex items-center gap-2 mb-6 border-b border-[var(--border-glass)] pb-4">
            <Mic className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-sm font-semibold text-slate-200">Real-time Transcript</h3>
          </div>

          <div className="flex-1 overflow-y-auto pr-4 space-y-4">
            {demo.transcriptHistory.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-50">
                <Radio className="w-12 h-12 text-slate-600 mb-4" />
                <p className="text-sm text-slate-400">Awaiting audio stream...</p>
              </div>
            )}

            {demo.transcriptHistory.map((s, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 items-start"
              >
                <div className="text-[10px] font-mono text-slate-500 mt-1.5 min-w-[40px]">
                  {String(Math.floor((i * 4) / 60)).padStart(2,"0")}:{String((i * 4) % 60).padStart(2,"0")}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed border max-w-[85%]
                  ${s.threat_score > 60 
                    ? "bg-red-500/10 border-red-500/20 text-white" 
                    : "bg-slate-800/50 border-slate-700/50 text-slate-300"}`}
                >
                  <TypewriterText text={s.transcript} speed={30} />
                </div>
              </motion.div>
            ))}
          </div>

          {/* AI Coach Pop-up (Floating Alert) */}
          <AnimatePresence>
            {seg?.alert && demo.isRunning && (
              <motion.div
                key={seg.alert}
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl flex items-start gap-4 shadow-2xl backdrop-blur-3xl"
                style={{ 
                  backgroundColor: "rgba(30, 41, 59, 0.9)",
                  border: `1px solid ${statusColor}`,
                  boxShadow: `0 20px 40px ${shadowColor}`
                }}
              >
                <div className="p-2 rounded-full" style={{ backgroundColor: `${statusColor}33` }}>
                  <AlertOctagon className="w-6 h-6" style={{ color: statusColor }} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white mb-1">Security Alert Triggered</p>
                  <p className="text-xs font-medium" style={{ color: statusColor }}>{seg.alert}</p>
                  {seg.coaching && (
                    <p className="text-xs text-slate-300 mt-2 border-t border-slate-700 pt-2">
                      <span className="font-bold text-cyan-400">AI Advice: </span>
                      {seg.coaching}
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

      </div>
    </div>
  );
}

function PhoneCallIcon({ isRunning }: { isRunning: boolean }) {
  if (isRunning) {
    return (
      <svg className="w-6 h-6 text-red-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    )
  }
  return (
    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  )
}
