import { useEffect } from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { ParticleField, ShieldOrb } from "@/components/hud";
import { ScanlinesOverlay } from "@/components/ui/ScanlinesOverlay";

export default function SplashScreen() {
  const glow = useSharedValue(0.6);

  useEffect(() => {
    glow.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
    const timeout = setTimeout(() => router.replace("/(tabs)"), 1400);
    return () => clearTimeout(timeout);
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <LinearGradient colors={["#03040A", "#091327", "#03040A"]} className="flex-1 items-center justify-center">
      <ParticleField />
      <ScanlinesOverlay />
      <Animated.View entering={FadeIn.duration(500)} style={glowStyle}>
        <ShieldOrb />
      </Animated.View>
      <Text className="mt-8 text-3xl font-semibold tracking-wider text-cyan-200">ShieldSense</Text>
      <Text className="mt-2 text-sm text-slate-300">Initializing neural defense mesh...</Text>
    </LinearGradient>
  );
}
