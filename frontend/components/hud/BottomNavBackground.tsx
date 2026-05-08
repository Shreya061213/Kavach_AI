import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";

export function BottomNavBackground() {
  return (
    <View className="absolute -top-10 left-0 right-0 h-16 items-center">
      <LinearGradient
        colors={["rgba(0,229,255,0.35)", "rgba(138,92,255,0.08)", "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="h-full w-11/12 rounded-full"
      />
    </View>
  );
}
