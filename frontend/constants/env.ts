import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra ?? {};

export const env = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? String(extra.apiUrl ?? "http://localhost:8000"),
  wsUrl: process.env.EXPO_PUBLIC_WS_URL ?? String(extra.wsUrl ?? "ws://localhost:8000/ws/stream"),
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  aiGatewayUrl: process.env.EXPO_PUBLIC_AI_GATEWAY_URL ?? "",
  environment: process.env.EXPO_PUBLIC_ENV ?? "development"
};
