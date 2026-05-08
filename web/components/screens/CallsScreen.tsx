"use client";
import { motion, AnimatePresence } from "framer-motion";
import ThreatCard from "@/components/ThreatCard";
import { useShieldStore } from "@/lib/store";
import { PhoneCall, Fingerprint, Activity, CheckCircle2, ShieldAlert } from "lucide-react";

export default function CallsScreen() {
  const { callThreats } = useShieldStore();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
      
      {/* Left Column */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <PhoneCall className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Voice Intelligence</h2>
            <p className="text-sm text-slate-400">Deepfake and Vishing detection</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Calls Blocked</p>
            <p className="text-3xl font-orbitron font-bold text-red-400">14</p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Deepfakes</p>
            <p className="text-3xl font-orbitron font-bold text-indigo-400">3</p>
          </div>
          <div className="glass-card rounded-2xl p-5 col-span-2 flex items-center justify-between">
             <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">AI Accuracy</p>
                <p className="text-3xl font-orbitron font-bold text-emerald-400">99.2%</p>
             </div>
             <Activity className="w-12 h-12 text-emerald-500/20" />
          </div>
        </div>

        {/* Deepfake Banner */}
        <motion.div 
          className="glass-card rounded-2xl p-5 border border-indigo-500/30 bg-indigo-500/5 relative overflow-hidden"
          animate={{ boxShadow: ["0 0 0px rgba(99,102,241,0)", "0 0 20px rgba(99,102,241,0.2)", "0 0 0px rgba(99,102,241,0)"] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="flex items-start gap-4 relative z-10">
            <Fingerprint className="w-6 h-6 text-indigo-400 mt-1" />
            <div>
              <p className="text-sm font-bold text-indigo-400 mb-1">Deepfake Voice Detection Active</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                ShieldSense uses RawNet2 + Resemblyzer AI to detect AI-cloned voices in real-time. A 87% synthetic call was blocked today.
              </p>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Right Column */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Pipeline Architecture */}
        <div className="glass-card rounded-3xl p-8 mb-4">
           <h3 className="text-sm font-bold text-slate-200 mb-6 uppercase tracking-widest flex items-center gap-2">
             <Activity className="w-4 h-4 text-cyan-400" />
             Live Processing Pipeline
           </h3>
           <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-700 before:to-transparent">
             {[
               { step: "Audio Intake", desc: "Whisper + Wav2Vec2 live transcription", icon: PhoneCall, color: "text-blue-400" },
               { step: "Synthetic Detection", desc: "RawNet2 voice embedding comparison", icon: Fingerprint, color: "text-indigo-400" },
               { step: "Psychological Analysis", desc: "DistilBERT coercion & intent scanning", icon: ShieldAlert, color: "text-amber-400" },
               { step: "Action Phase", desc: "AI Coach deploys real-time countermeasures", icon: CheckCircle2, color: "text-emerald-400" }
             ].map((item, i) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-slate-700 bg-slate-800 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow">
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl glass-card">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-200 text-sm">{item.step}</span>
                    </div>
                    <div className="text-slate-400 text-xs leading-relaxed">{item.desc}</div>
                  </div>
                </div>
             ))}
           </div>
        </div>

        {/* Threat Log */}
        <div>
          <h3 className="text-sm font-bold text-slate-300 mb-4 px-2">Voice Threat History</h3>
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {callThreats.map((t, i) => <ThreatCard key={t.id} type="call" threat={t} index={0} />)}
            </AnimatePresence>
          </div>
        </div>

      </div>

    </div>
  );
}
