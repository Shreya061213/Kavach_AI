"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Users, PhoneCall, ShieldCheck } from "lucide-react";
import { useShieldStore } from "@/lib/store";

export default function OnboardingScreen() {
  const { completeOnboarding } = useShieldStore();
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  useEffect(() => {
    if (step === 4) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              completeOnboarding();
            }, 800); // Small delay before unmounting the onboarding
            return 100;
          }
          // Slow down as it gets closer to 100 to feel like real scanning
          const increment = prev < 80 ? 5 : prev < 95 ? 2 : 1;
          return prev + increment;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [step, completeOnboarding]);

  const renderContent = () => {
    switch (step) {
      case 1:
        return (
          <OnboardingCard 
            key="step1"
            icon={MessageSquare}
            title="Allow ScamShield to read your SMS?"
            description="Required to scan messages for smishing scams targeting Indian users."
            onAllow={nextStep}
            onDeny={nextStep}
          />
        );
      case 2:
        return (
          <OnboardingCard 
            key="step2"
            icon={Users}
            title="Allow ScamShield to access Contacts?"
            description="Used to identify whether incoming calls are from saved contacts."
            onAllow={nextStep}
            onDeny={nextStep}
          />
        );
      case 3:
        return (
          <OnboardingCard 
            key="step3"
            icon={PhoneCall}
            title="Allow ScamShield to monitor incoming calls?"
            description="Detects AI voice clones and vishing attempts in real time."
            onAllow={nextStep}
            onDeny={nextStep}
          />
        );
      case 4:
        return (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex flex-col items-center text-center p-8 w-full max-w-sm mx-auto"
          >
            <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-8 relative">
              <ShieldCheck className="w-10 h-10 text-indigo-400 relative z-10" />
              {progress < 100 && (
                <svg className="absolute inset-0 w-full h-full animate-spin text-indigo-500/50" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="300" strokeDashoffset={300 - (300 * progress) / 100} strokeLinecap="round" />
                </svg>
              )}
            </div>
            
            <h2 className="text-xl font-bold text-white mb-2">
              {progress < 100 ? "Scanning your last 7 days of SMS messages..." : "Scan Complete!"}
            </h2>
            <p className="text-sm text-slate-400 mb-8">
              {progress < 100 ? "Analysing patterns, URLs, and sender reputation" : "Your device is now protected."}
            </p>

            {/* Progress Bar */}
            <div className="w-full">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
                <motion.div 
                  className="h-full bg-indigo-500 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "linear" }}
                />
              </div>
              <p className="text-xs font-mono text-indigo-400 font-bold">{progress}%</p>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a] z-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[400px]">
        
        {/* Header (Hidden on scanning step) */}
        {step < 4 && (
          <div className="mb-8 px-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-tight">ScamShield India</h1>
                <p className="text-xs text-slate-400">Setup • Step {step} of 3</p>
              </div>
            </div>

            {/* Step Indicators */}
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <div key={s} className={`h-1 flex-1 rounded-full ${step >= s ? "bg-indigo-500" : "bg-slate-800"}`} />
              ))}
            </div>
          </div>
        )}

        <div className="relative">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

function OnboardingCard({ icon: Icon, title, description, onAllow, onDeny }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="glass-card rounded-[2rem] p-6 md:p-8 flex flex-col min-h-[360px]"
    >
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
        <Icon className="w-6 h-6 text-indigo-400" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">{title}</h2>
      <p className="text-sm text-slate-400 leading-relaxed mb-auto">{description}</p>

      <div className="flex flex-col gap-3 mt-8">
        <button 
          onClick={onAllow}
          className="w-full py-4 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold tracking-wide transition-all shadow-lg active:scale-[0.98]"
        >
          Allow
        </button>
        <button 
          onClick={onDeny}
          className="w-full py-4 rounded-2xl text-slate-400 hover:text-white font-medium transition-colors"
        >
          Deny
        </button>
      </div>
    </motion.div>
  );
}
