import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBackground } from "@/components/hud";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#00E5FF",
        tabBarInactiveTintColor: "#7F97B8",
        tabBarBackground: () => <BottomNavBackground />,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "#050913EE",
          borderTopColor: "rgba(0,229,255,0.28)",
          height: 72,
          paddingBottom: 8
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark-outline" size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="sms"
        options={{
          title: "SMS",
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses-outline" size={size} color={color} />
        }}
      />
      <Tabs.Screen
        name="calls"
        options={{
          title: "Calls",
          tabBarIcon: ({ color, size }) => <Ionicons name="call-outline" size={size} color={color} />
        }}
      />
    </Tabs>
  );
}
