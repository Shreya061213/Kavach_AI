import { View } from "react-native";

export function ScanlinesOverlay() {
  return (
    <View className="absolute inset-0 opacity-25">
      {Array.from({ length: 40 }).map((_, idx) => (
        <View key={`scan-${idx}`} className="h-[1px] w-full bg-cyan-300/20" style={{ marginTop: 8 }} />
      ))}
    </View>
  );
}
