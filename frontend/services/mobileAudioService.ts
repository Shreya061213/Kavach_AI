// frontend/services/mobileAudioService.ts
import { callAudioModule, CallAudioData, CallStateData } from '@/modules/CallAudioModule';
import { audioStreamer } from './websocketClient';

class MobileAudioService {
  private isStreaming = false;
  private callActive = false;
  private subscriptions: any[] = [];

  async initialize() {
    // Check permissions
    const permissions = await callAudioModule.checkPermissions();
    if (!permissions.recordAudio || !permissions.readPhoneState) {
      throw new Error('Required permissions not granted. Please enable microphone and phone state permissions.');
    }

    // Set up event listeners
    this.subscriptions = [
      callAudioModule.onCallStateChanged(this.handleCallStateChange.bind(this)),
      callAudioModule.onCallAudioData(this.handleAudioData.bind(this)),
      callAudioModule.onCallAudioError(this.handleAudioError.bind(this)),
    ];
  }

  async startCallMonitoring() {
    if (this.isStreaming) {
      return;
    }

    try {
      await callAudioModule.startCallAudioStreaming();
      this.isStreaming = true;
    } catch (error) {
      console.error('Failed to start call audio streaming:', error);
      throw error;
    }
  }

  async stopCallMonitoring() {
    if (!this.isStreaming) {
      return;
    }

    try {
      await callAudioModule.stopCallAudioStreaming();
      this.isStreaming = false;
      this.callActive = false;

      // Stop WebSocket streaming if active
      if (audioStreamer.isActive()) {
        audioStreamer.stopAudioStream();
      }
    } catch (error) {
      console.error('Failed to stop call audio streaming:', error);
    }
  }

  private handleCallStateChange(data: CallStateData) {
    console.log('Call state changed:', data);

    switch (data.callState) {
      case 'RINGING':
        // Call is ringing - prepare for potential answer
        this.callActive = false;
        break;

      case 'OFFHOOK':
        // Call answered - start real-time analysis
        this.callActive = true;
        this.startRealtimeAnalysis(data.incomingNumber);
        break;

      case 'IDLE':
        // Call ended - stop analysis
        this.callActive = false;
        if (audioStreamer.isActive()) {
          audioStreamer.stopAudioStream();
        }
        break;
    }
  }

  private async startRealtimeAnalysis(callerId?: string) {
    try {
      // Start WebSocket audio streaming
      await audioStreamer.startAudioStream(callerId);
    } catch (error) {
      console.error('Failed to start realtime analysis:', error);
    }
  }

  private handleAudioData(data: CallAudioData) {
    if (!this.callActive) {
      return;
    }

    // Forward audio data to WebSocket streamer
    // Note: In a real implementation, you'd need to integrate this with the WebSocket
    // For now, this demonstrates the data flow
    console.log('Received call audio data:', data.timestamp);
  }

  private handleAudioError(error: { error: string }) {
    console.error('Call audio error:', error);
    this.stopCallMonitoring();
  }

  isActive(): boolean {
    return this.isStreaming;
  }

  isCallActive(): boolean {
    return this.callActive;
  }

  cleanup() {
    this.subscriptions.forEach(sub => sub.remove());
    this.subscriptions = [];
    this.stopCallMonitoring();
  }
}

export const mobileAudioService = new MobileAudioService();