// frontend/modules/CallAudioModule.ts
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

const { CallAudioModule: CallAudioModuleNative } = NativeModules;

export interface CallAudioData {
  audioData: string; // Base64 encoded PCM data
  sampleRate: number;
  timestamp: number;
}

export interface CallStateData {
  callState: 'RINGING' | 'OFFHOOK' | 'IDLE';
  incomingNumber?: string;
}

export interface PermissionStatus {
  recordAudio: boolean;
  readPhoneState: boolean;
}

class CallAudioModule {
  private eventEmitter: NativeEventEmitter;

  constructor() {
    this.eventEmitter = new NativeEventEmitter(CallAudioModuleNative);
  }

  // Check permissions
  async checkPermissions(): Promise<PermissionStatus> {
    if (Platform.OS !== 'android') {
      return { recordAudio: false, readPhoneState: false };
    }
    return CallAudioModuleNative.checkPermissions();
  }

  // Start call audio streaming
  async startCallAudioStreaming(): Promise<string> {
    if (Platform.OS !== 'android') {
      throw new Error('Call audio streaming is only available on Android');
    }
    return CallAudioModuleNative.startCallAudioStreaming();
  }

  // Stop call audio streaming
  async stopCallAudioStreaming(): Promise<string> {
    if (Platform.OS !== 'android') {
      return CallAudioModuleNative.stopCallAudioStreaming();
    }
    return Promise.resolve('Not supported on this platform');
  }

  // Event listeners
  onCallAudioData(callback: (data: CallAudioData) => void) {
    return this.eventEmitter.addListener('CallAudioData', callback);
  }

  onCallStateChanged(callback: (data: CallStateData) => void) {
    return this.eventEmitter.addListener('CallStateChanged', callback);
  }

  onCallAudioError(callback: (error: { error: string }) => void) {
    return this.eventEmitter.addListener('CallAudioError', callback);
  }
}

export const callAudioModule = new CallAudioModule();