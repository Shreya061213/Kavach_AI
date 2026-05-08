import { env } from "@/constants/env";
import { useAlertStore, useRealtimeStore, useThreatStore, useWebsocketStore } from "@/store";
import { CoachMessageEvent, DeepfakeAlertEvent, ThreatEvent, TranscriptEvent, WaveformState, WsEnvelope } from "@/store/types";

let socket: WebSocket | null = null;
let audioSocket: WebSocket | null = null; // Dedicated audio streaming socket

export function connectRealtime() {
  const { setStatus, markMessage } = useWebsocketStore.getState();
  if (socket && socket.readyState === WebSocket.OPEN) {
    return socket;
  }

  setStatus("connecting");
  socket = new WebSocket(env.wsUrl);

  socket.onopen = () => {
    setStatus("connected");
    socket?.send(JSON.stringify({ action: "subscribe", channel: "threats.live" }));
  };

  socket.onclose = () => setStatus("disconnected");
  socket.onerror = () => setStatus("disconnected");
  socket.onmessage = (event) => {
    markMessage();
    const parsed = JSON.parse(event.data) as WsEnvelope<
      ThreatEvent | TranscriptEvent | DeepfakeAlertEvent | CoachMessageEvent | { state: WaveformState }
    >;
    if (parsed.event === "threat.update") {
      useThreatStore.getState().pushThreat(parsed.payload);
      useAlertStore.getState().enqueueAlert(parsed.payload);
    } else if (parsed.event === "transcript_update") {
      useRealtimeStore.getState().pushTranscript(parsed.payload as TranscriptEvent);
    } else if (parsed.event === "deepfake_alert") {
      useRealtimeStore.getState().pushDeepfakeAlert(parsed.payload as DeepfakeAlertEvent);
    } else if (parsed.event === "ai_coach_message") {
      useRealtimeStore.getState().pushCoachMessage(parsed.payload as CoachMessageEvent);
    } else if (parsed.event === "waveform_state") {
      useRealtimeStore.getState().setWaveformState((parsed.payload as { state: WaveformState }).state);
    } else if (parsed.event === "demo_complete") {
      useRealtimeStore.getState().setDemoRunning(false);
    }
  };

  return socket;
}

export function sendRealtimeCommand(action: "start_demo" | "stop_demo" | "audio_chunk" | "request_analysis") {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify({ action }));
}

// Audio Streaming Functions
export class AudioStreamer {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private isStreaming = false;
  private sequenceId = 0;

  async startAudioStream(knownSpeakerId?: string) {
    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        }
      });

      // Create audio context for processing
      this.audioContext = new AudioContext({ sampleRate: 16000 });

      // Connect to audio gateway WebSocket
      audioSocket = new WebSocket(`${env.wsUrl.replace('ws://', '').replace('wss://', '')}/ws/audio/gateway`);

      audioSocket.onopen = () => {
        // Send start command with known speaker
        const startMessage = {
          action: "start_audio_stream",
          known_speaker_id: knownSpeakerId || null,
          sample_rate: 16000,
          channels: 1
        };
        audioSocket?.send(JSON.stringify(startMessage));

        // Start recording and streaming
        this.startRecording();
      };

      audioSocket.onmessage = (event) => {
        // Handle analysis results (already handled by main socket)
        // This socket is for audio data only
      };

      audioSocket.onclose = () => {
        this.stopAudioStream();
      };

      audioSocket.onerror = (error) => {
        console.error("Audio streaming error:", error);
        this.stopAudioStream();
      };

    } catch (error) {
      console.error("Failed to start audio stream:", error);
      throw error;
    }
  }

  private startRecording() {
    if (!this.stream) return;

    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: 'audio/webm;codecs=opus'
    });

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0 && audioSocket?.readyState === WebSocket.OPEN) {
        // Convert blob to array buffer
        event.data.arrayBuffer().then(buffer => {
          // Send raw audio data
          audioSocket?.send(buffer);

          // Also send as base64 for compatibility
          const reader = new FileReader();
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            socket?.send(JSON.stringify({
              action: "audio_chunk",
              audio_data: base64,
              timestamp: Date.now(),
              sequence_id: this.sequenceId++,
              sample_rate: 16000
            }));
          };
          reader.readAsDataURL(event.data);
        });
      }
    };

    // Collect data every 100ms for low latency
    this.mediaRecorder.start(100);
    this.isStreaming = true;
  }

  stopAudioStream() {
    this.isStreaming = false;

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }

    if (this.audioContext) {
      this.audioContext.close();
    }

    if (audioSocket) {
      audioSocket.send(JSON.stringify({ action: "stop_audio_stream" }));
      audioSocket.close();
      audioSocket = null;
    }

    this.mediaRecorder = null;
    this.stream = null;
    this.audioContext = null;
  }

  isActive(): boolean {
    return this.isStreaming;
  }
}

// Global audio streamer instance
export const audioStreamer = new AudioStreamer();
