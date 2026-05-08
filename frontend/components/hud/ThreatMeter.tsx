import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";

type Props = { score: number };

export function ThreatMeter({ score }: Props) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const normalized = Math.min(100, Math.max(0, score));
  const offset = circumference - (normalized / 100) * circumference;

  return (
    <View className="items-center">
      <Svg width={110} height={110}>
        <Circle cx="55" cy="55" r={radius} stroke="rgba(255,255,255,0.15)" strokeWidth={8} fill="transparent" />
        <Circle
          cx="55"
          cy="55"
          r={radius}
          stroke={score > 75 ? "#FF4478" : score > 45 ? "#FFB347" : "#50F0B2"}
          strokeWidth={8}
          fill="transparent"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 55 55)"
        />
      </Svg>
      <Text className="-mt-16 text-xl font-bold text-white">{score}</Text>
      <Text className="mt-8 text-xs text-slate-300">Threat Index</Text>
    </View>
  );
}
