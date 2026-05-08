"use client";
import { motion } from "framer-motion";
import { Bell, Search, Activity, ShieldAlert } from "lucide-react";
import { useShieldStore } from "@/lib/store";

export default function Header() {
  const { isShieldActive } = useShieldStore();

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-[var(--border-glass)] px-6 py-4 flex items-center justify-between">
      
      {/* Global Search / Status */}
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-md w-full hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search intelligence database, phone numbers, or URLs..." 
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-full pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        
        {/* Protection Status Pill */}
        <motion.div 
          className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border"
          animate={{
            borderColor: isShieldActive ? "rgba(16, 185, 129, 0.4)" : "rgba(239, 68, 68, 0.4)",
            backgroundColor: isShieldActive ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)"
          }}
        >
          {isShieldActive ? <Activity className="w-4 h-4 text-emerald-400" /> : <ShieldAlert className="w-4 h-4 text-red-400" />}
          <span className={`text-xs font-semibold ${isShieldActive ? "text-emerald-400" : "text-red-400"}`}>
            {isShieldActive ? "Real-time Monitoring Active" : "Monitoring Disabled"}
          </span>
        </motion.div>

        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 border-l border-slate-700/50 pl-6">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-lg">
            S
          </div>
          <div className="hidden lg:block">
            <p className="text-sm font-semibold text-slate-200">System Admin</p>
            <p className="text-xs text-slate-500">Owner</p>
          </div>
        </div>

      </div>
    </header>
  );
}
