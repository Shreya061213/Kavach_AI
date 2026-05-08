import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useRealtimeStore } from "@/store";

export function AICoachOverlay() {
  const message = useRealtimeStore((s) => s.coachMessages[0]);
  if (!message) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(420)}
      className="absolute bottom-24 left-4 right-4 rounded-2xl border border-cyan-300/40 bg-slate-950/85 p-4"
    >
      <Text className="text-xs tracking-widest text-cyan-300">AI COACH</Text>
      <Text className="mt-2 text-sm text-white">{message.message}</Text>
    </Animated.View>
  );
}
