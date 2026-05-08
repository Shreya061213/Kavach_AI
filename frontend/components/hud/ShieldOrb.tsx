import { useEffect } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";

export function ShieldOrb() {
  const pulse = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.08, { duration: 1500, easing: Easing.inOut(Easing.ease) }), -1, true);
    rotate.value = withRepeat(withTiming(360, { duration: 6000, easing: Easing.linear }), -1, false);
  }, [pulse, rotate]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotate.value}deg` }] }));

  return (
    <View className="items-center justify-center">
      <Animated.View style={pulseStyle} className="h-56 w-56 items-center justify-center rounded-full bg-cyan-400/10">
        <Animated.View style={spinStyle}>
          <Svg width={190} height={190} viewBox="0 0 190 190">
            <Defs>
              <LinearGradient id="orb" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#00E5FF" stopOpacity="0.95" />
                <Stop offset="100%" stopColor="#8A5CFF" stopOpacity="0.9" />
              </LinearGradient>
            </Defs>
            <Circle cx="95" cy="95" r="84" stroke="url(#orb)" strokeWidth="3" fill="rgba(10,20,40,0.3)" />
            <Circle cx="95" cy="95" r="62" stroke="#5AF2FF" strokeWidth="1.5" fill="none" />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
