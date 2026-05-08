"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Activity, Lock, AlertTriangle, ShieldCheck, Zap } from "lucide-react";
import { useShieldStore } from "@/lib/store";
import NumberTicker from "@/components/NumberTicker";

export default function DashboardScreen() {
  const { isShieldActive, setShieldActive, globalLogs, threatsBlockedLive } = useShieldStore();

  const stats = [
    { label: "Threats Blocked", value: threatsBlockedLive, isNumeric: true, icon: Shield, color: "text-emerald-400" },
    { label: "AI Confidence", value: "99.8%", isNumeric: false, icon: Zap, color: "text-cyan-400" },
    { label: "Active Scams Monitored", value: "42", isNumeric: false, icon: Activity, color: "text-amber-400" },
  ];

  return (
    <div className="space-y-6">
      
      {/* Hero Protection Status */}
      <section className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden flex flex-col items-center justify-center text-center min-h-[400px]">
        {/* Background glow behind shield */}
        <div 
          className="absolute w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none transition-colors duration-1000"
          style={{ 
            background: isShieldActive ? "radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)" : "radial-gradient(circle, rgba(239,68,68,0.15) 0%, transparent 70%)"
          }}
        />

        {/* Big Shield Orb */}
        <motion.div 
          className="relative z-10 w-48 h-48 rounded-full flex items-center justify-center mb-8 cursor-pointer group"
          onClick={() => setShieldActive(!isShieldActive)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Orbital rings */}
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border"
              style={{ 
                borderColor: isShieldActive ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)",
                borderStyle: i % 2 === 0 ? 'dashed' : 'solid'
              }}
              animate={{ 
                scale: isShieldActive ? [1, 1 + (i * 0.2), 1] : 1,
                rotate: isShieldActive ? (i % 2 === 0 ? 360 : -360) : 0,
                opacity: isShieldActive ? [0.3, 0.8, 0.3] : 0.2
              }}
              transition={{ 
                scale: { duration: 2 + i, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 15 + (i * 5), repeat: Infinity, ease: "linear" }
              }}
            />
          ))}

          {/* Core Shield Icon */}
          <div className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-500 border-2 relative
            ${isShieldActive ? "bg-emerald-500/20 border-emerald-500/50 shadow-emerald-500/20" : "bg-red-500/20 border-red-500/50 shadow-red-500/20"}`}
          >
            {/* Magnetic Spotlight */}
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
                 style={{ background: "radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)" }} />
            
            {isShieldActive ? (
              <ShieldCheck className="w-16 h-16 text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
            ) : (
              <AlertTriangle className="w-16 h-16 text-red-400 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
            )}
          </div>
        </motion.div>

        <h2 className="font-orbitron text-4xl font-bold text-white mb-3">
          {isShieldActive ? "You Are Protected" : "Protection Disabled"}
        </h2>
        <p className="text-slate-400 max-w-md mx-auto">
          {isShieldActive 
            ? "ShieldSense AI is actively monitoring incoming audio, text, and data streams for cognitive manipulation and fraud."
            : "Your device is vulnerable. Tap the shield to activate real-time AI security monitoring."}
        </p>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            className="glass-card rounded-2xl p-6 flex items-center gap-4 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-slate-800/50 border border-slate-700/50 transition-colors group-hover:bg-slate-700/50 ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">{stat.label}</p>
              <h3 className="text-2xl font-bold font-orbitron text-white">
                {stat.isNumeric ? <NumberTicker value={stat.value as number} /> : stat.value}
              </h3>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Live Threat Log */}
      <section className="glass-card rounded-3xl p-8 overflow-hidden relative">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-orbitron font-bold text-lg text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-cyan-400" />
            Recent Security Events
          </h3>
          <button className="text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors">View Full Report</button>
        </div>

        <div className="space-y-3 relative">
          <AnimatePresence initial={false}>
            {globalLogs.slice(0, 4).map((log) => (
              <motion.div 
                key={log.id} 
                initial={{ opacity: 0, y: -20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.2 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-[var(--border-glass)] hover:bg-slate-800/50 transition-colors relative overflow-hidden"
              >
                {/* Highlight flash on new item */}
                <motion.div className="absolute inset-0 bg-cyan-500/10 pointer-events-none"
                            initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1, delay: 0.2 }} />
                <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-2 h-2 rounded-full ${
                    log.severity === 'critical' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 
                    log.severity === 'high' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]' : 
                    'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]'
                  }`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{log.event}</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">{log.source}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 font-mono mt-3 sm:mt-0 relative z-10">{log.time}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

    </div>
  );
}
