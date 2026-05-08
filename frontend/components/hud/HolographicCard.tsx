import { PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type Props = PropsWithChildren<{ title: string; subtitle?: string }>;

export function HolographicCard({ title, subtitle, children }: Props) {
  return (
    <LinearGradient colors={["rgba(0,229,255,0.2)", "rgba(138,92,255,0.15)"]} className="rounded-3xl p-[1px]">
      <View className="rounded-3xl bg-slate-950/70 p-4">
        <Text className="text-base font-semibold text-cyan-200">{title}</Text>
        {subtitle ? <Text className="mt-1 text-xs text-slate-400">{subtitle}</Text> : null}
        <View className="mt-3">{children}</View>
      </View>
    </LinearGradient>
  );
}
