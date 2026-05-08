import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useEffect } from "react";
import { WaveformState } from "@/store/types";

type Props = { state: WaveformState };

function WaveBar({ index, amp, state }: { index: number; amp: Animated.SharedValue<number>; state: WaveformState }) {
  const style = useAnimatedStyle(() => {
    const base = (index % 7) + 4;
    return {
      height: base * 4 * amp.value,
      backgroundColor: state === "danger" ? "#FF4478" : "#00E5FF",
      width: 4,
      borderRadius: 4
    };
  });
  return <Animated.View style={style} />;
}

export function Waveform({ state }: Props) {
  const bars = Array.from({ length: 24 });
  const amp = useSharedValue(0.5);

  useEffect(() => {
    const target = state === "danger" ? 1 : state === "scanning" ? 0.72 : 0.42;
    amp.value = withRepeat(withTiming(target, { duration: 550, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [amp, state]);

  return (
    <View className="flex-row items-end justify-between rounded-2xl border border-cyan-300/30 bg-slate-950/60 px-3 py-4">
      {bars.map((_, index) => (
        <WaveBar key={`bar-${index}`} index={index} amp={amp} state={state} />
      ))}
    </View>
  );
}
