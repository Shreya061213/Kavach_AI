import { useEffect } from "react";
import { connectRealtime } from "@/services/websocketClient";

export function useRealtimeBootstrap() {
  useEffect(() => {
    connectRealtime();
  }, []);
}
