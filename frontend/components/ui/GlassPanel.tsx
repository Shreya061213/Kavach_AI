import { LinearGradient } from "expo-linear-gradient";
import { PropsWithChildren } from "react";
import { View } from "react-native";

export function GlassPanel({ children }: PropsWithChildren) {
  return (
    <LinearGradient
      colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.04)"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="rounded-3xl border border-white/20 p-4"
    >
      <View className="rounded-2xl bg-slate-900/40 p-4">{children}</View>
    </LinearGradient>
  );
}
