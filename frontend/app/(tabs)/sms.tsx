import { ScrollView, Text, View } from "react-native";
import { HolographicCard } from "@/components/hud";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useEffect } from "react";

export default function SmsScreen() {
  const scan = useSharedValue(0);
  useEffect(() => {
    scan.value = withRepeat(withTiming(220, { duration: 1500, easing: Easing.linear }), -1, false);
  }, [scan]);

  const scanStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scan.value }] }));
  const smsSamples = [
    "Your KYC is blocked. Verify OTP immediately.",
    "Police cyber cell notice: pay penalty now.",
    "Bank alert: account suspension unless you confirm PIN."
  ];

  return (
    <ScrollView className="flex-1 bg-[#02030A] px-5 pt-14">
      <Text className="text-3xl font-semibold text-white">SMS Shield</Text>
      <Text className="mt-1 text-slate-300">Phishing and manipulation visual scanner</Text>

      <View className="mt-6 overflow-hidden rounded-2xl border border-cyan-300/30 bg-slate-950/80 p-4">
        <Animated.View className="h-[2px] w-full bg-cyan-300/80" style={scanStyle} />
        <Text className="mt-4 text-xs text-cyan-200">REALTIME SCAN ACTIVE</Text>
      </View>

      <View className="mb-28 mt-4 gap-3">
        {smsSamples.map((sample) => (
          <HolographicCard key={sample} title="Suspected Scam SMS" subtitle="Mock signal analysis">
            <Text className="text-sm text-slate-200">{sample}</Text>
            <Text className="mt-2 text-xs text-rose-300">Indicators: urgency, fear trigger, authority impersonation</Text>
          </HolographicCard>
        ))}
      </View>
    </ScrollView>
  );
}
