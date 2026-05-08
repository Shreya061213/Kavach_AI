"use client";
import { motion } from "framer-motion";
import { Lightbulb, ShieldCheck, AlertCircle, PhoneOff, Fingerprint, Search, Link2, ShieldAlert, ArrowRight, Phone } from "lucide-react";
import { useShieldStore } from "@/lib/store";

const TIPS = [
  {
    icon: Link2,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    title: "Beware of fake e-Challans",
    desc: "Real e-Challans come from parivahan.gov.in — never a shortened URL like bit.ly or tinyurl."
  },
  {
    icon: PhoneOff,
    color: "text-red-400",
    bg: "bg-red-500/10",
    title: "Never share OTP or UPI PIN",
    desc: "Government agencies, banks, and police never call asking for OTPs or UPI payments."
  },
  {
    icon: Fingerprint,
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    title: "Verify voice identity",
    desc: "AI voice clones can be trained on just 3 seconds of audio. Always verify by asking a personal question."
  },
  {
    icon: ShieldAlert,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    title: "Report suspicious activity",
    desc: "Call the Cyber Crime Helpline 1930 immediately if you suspect fraud. The first hour matters most."
  },
  {
    icon: Search,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    title: "Check sender IDs carefully",
    desc: "Banks use 6-character alphabetic sender IDs (HDFCBK, SBIINB), not random phone numbers."
  },
  {
    icon: AlertCircle,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    title: "Don't click unknown links",
    desc: "If a message creates urgency or fear, pause. Open the official app instead of clicking the link."
  }
];

export default function TipsScreen() {
  const { setActiveTab } = useShieldStore();

  return (
    <div className="max-w-4xl mx-auto pb-24 md:pb-0">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <Lightbulb className="w-6 h-6 text-amber-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Safety Tips</h2>
          <p className="text-sm text-slate-400">Stay one step ahead of scammers</p>
        </div>
      </div>

      {/* Intro Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-5 mb-6 flex items-center gap-4 border-indigo-500/30"
      >
        <ShieldCheck className="w-6 h-6 text-indigo-400 flex-shrink-0" />
        <p className="text-sm text-slate-300">
          <span className="font-bold text-white">Knowledge is your best defence.</span> Learn these tips to spot scams instantly.
        </p>
      </motion.div>

      {/* Tips List */}
      <div className="flex flex-col gap-4 mb-8">
        {TIPS.map((tip, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-5 flex items-start gap-4 hover:bg-slate-800/80 transition-colors"
          >
            <div className={`w-10 h-10 rounded-xl ${tip.bg} flex items-center justify-center flex-shrink-0 mt-1`}>
              <tip.icon className={`w-5 h-5 ${tip.color}`} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-1">{tip.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{tip.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-4">
        <motion.button 
          onClick={() => setActiveTab("report")}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-bold text-indigo-400 transition-colors flex items-center justify-center gap-2"
        >
          Report a scam
          <ArrowRight className="w-4 h-4" />
        </motion.button>

        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
          className="w-full py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm font-bold text-red-400 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>Cyber Crime Helpline: <a href="tel:1930" className="underline hover:text-white">1930</a></span>
          </div>
          <span className="hidden sm:inline text-red-500/50">|</span>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            <span>CERT-In: <a href="tel:1800-11-4949" className="underline hover:text-white">1800-11-4949</a></span>
          </div>
        </motion.div>
      </div>

    </div>
  );
}
