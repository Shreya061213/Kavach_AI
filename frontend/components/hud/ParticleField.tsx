import { View } from "react-native";

export function ParticleField() {
  return (
    <View className="absolute inset-0 opacity-40">
      {Array.from({ length: 36 }).map((_, idx) => (
        <View
          key={`particle-${idx}`}
          className="absolute h-1 w-1 rounded-full bg-cyan-300/80"
          style={{
            left: `${(idx * 17) % 100}%`,
            top: `${(idx * 11) % 100}%`
          }}
        />
      ))}
    </View>
  );
}
