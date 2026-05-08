"use client";
import { useShieldStore, type TabType } from "@/lib/store";
import { LayoutDashboard, MessageSquareWarning, PhoneCall, ShieldAlert, Lightbulb } from "lucide-react";

export default function MobileNav() {
  const { activeTab, setActiveTab } = useShieldStore();

  const navItems = [
    { id: "dashboard", label: "Home", icon: LayoutDashboard },
    { id: "sms", label: "SMS", icon: MessageSquareWarning },
    { id: "calls", label: "Calls", icon: PhoneCall },
    { id: "report", label: "Report", icon: ShieldAlert },
    { id: "tips", label: "Tips", icon: Lightbulb },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-[var(--border-glass)] z-50 px-2 py-2 pb-safe shadow-2xl">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabType)}
              className="flex flex-col items-center justify-center w-16 h-12 relative"
            >
              <item.icon 
                className={`w-5 h-5 mb-1 transition-all duration-300 ${isActive ? "text-cyan-400" : "text-slate-500"}`} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={`text-[10px] font-bold transition-all duration-300 ${isActive ? "text-cyan-400" : "text-slate-500"}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute top-0 w-8 h-1 bg-cyan-400 rounded-b-full shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
