import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { connectRealtime, sendRealtimeCommand } from "@/services/websocketClient";
import { HolographicCard, ShieldOrb, ThreatMeter } from "@/components/hud";
import { useRealtimeStore, useThreatStore, useWebsocketStore } from "@/store";
import { ScanlinesOverlay } from "@/components/ui/ScanlinesOverlay";

export default function HomeScreen() {
  const score = useThreatStore((s) => s.activeThreatScore);
  const wsStatus = useWebsocketStore((s) => s.status);
  const events = useThreatStore((s) => s.recentEvents);
  const isDemoRunning = useRealtimeStore((s) => s.isDemoRunning);
  const setDemoRunning = useRealtimeStore((s) => s.setDemoRunning);

  useEffect(() => {
    connectRealtime();
  }, []);

  return (
    <ScrollView className="flex-1 bg-[#02030A] px-5 pt-14">
      <ScanlinesOverlay />
      <Text className="text-3xl font-semibold text-white">Neural Defense HUD</Text>
      <Text className="mt-1 text-slate-300">Realtime trust intelligence core</Text>

      <View className="mt-6 items-center">
        <ShieldOrb />
      </View>

      <View className="mt-4 items-center">
        <ThreatMeter score={score} />
      </View>

      <View className="mt-4">
        <HolographicCard title="Realtime Channel" subtitle="Gateway status">
          <Text className="text-cyan-300">{wsStatus.toUpperCase()}</Text>
        </HolographicCard>
      </View>

      <View className="mt-4">
        <HolographicCard title="Play Demo Scam" subtitle="Mock realtime intelligence">
          <Text
            className="rounded-xl border border-cyan-300/40 bg-cyan-300/10 px-4 py-3 text-center text-cyan-200"
            onPress={() => {
              if (isDemoRunning) {
                sendRealtimeCommand("stop_demo");
                setDemoRunning(false);
                return;
              }
              sendRealtimeCommand("start_demo");
              setDemoRunning(true);
            }}
          >
            {isDemoRunning ? "Stop Demo" : "Play Demo Scam"}
          </Text>
        </HolographicCard>
      </View>

      <View className="mb-28 mt-4">
        <HolographicCard title="Threat Activity Feed">
          {events.slice(0, 3).map((evt) => (
            <Text key={evt.id} className="mb-2 text-sm text-slate-200">
              [{evt.source.toUpperCase()}] {evt.message} ({evt.score})
            </Text>
          ))}
        </HolographicCard>
      </View>
    </ScrollView>
  );
}
