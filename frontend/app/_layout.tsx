import "react-native-reanimated";
import "@/styles.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="splash" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
