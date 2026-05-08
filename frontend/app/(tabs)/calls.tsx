import { ScrollView, Text, View } from "react-native";
import { AICoachOverlay, HolographicCard, ThreatMeter, Waveform } from "@/components/hud";
import { useRealtimeStore, useThreatStore } from "@/store";

export default function CallsScreen() {
  const transcript = useRealtimeStore((s) => s.transcript);
  const waveformState = useRealtimeStore((s) => s.waveformState);
  const deepfakeAlerts = useRealtimeStore((s) => s.deepfakeAlerts);
  const score = useThreatStore((s) => s.activeThreatScore);

  return (
    <View className="flex-1 bg-[#02030A]">
      <ScrollView className="flex-1 px-5 pt-14">
        <Text className="text-3xl font-semibold text-white">Call Shield</Text>
        <Text className="mt-1 text-slate-300">Live transcript and deepfake defense stream</Text>

        <View className="mt-5 items-center">
          <ThreatMeter score={score} />
        </View>

        <View className="mt-4">
          <Waveform state={waveformState} />
        </View>

        <View className="mt-4">
          <HolographicCard title="Live Transcript">
            {transcript.length === 0 ? (
              <Text className="text-slate-300">No active stream. Start demo from Home.</Text>
            ) : (
              transcript.slice(-4).map((line) => (
                <Text key={line.id} className="mb-2 text-sm text-slate-200">
                  {line.speaker === "caller" ? "Caller" : "System"}: {line.text}
                </Text>
              ))
            )}
          </HolographicCard>
        </View>

        <View className="mb-32 mt-4">
          <HolographicCard title="Deepfake Warnings">
            {deepfakeAlerts.length === 0 ? (
              <Text className="text-slate-300">No anomalies detected.</Text>
            ) : (
              deepfakeAlerts.map((alert) => (
                <Text key={alert.id} className="mb-2 text-sm text-rose-300">
                  {alert.message} ({alert.risk}%)
                </Text>
              ))
            )}
          </HolographicCard>
        </View>
      </ScrollView>
      <AICoachOverlay />
    </View>
  );
}
