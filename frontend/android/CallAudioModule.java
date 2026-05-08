// android/app/src/main/java/com/shieldsense/CallAudioModule.java
package com.shieldsense;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import android.telephony.TelephonyManager;

import androidx.core.app.ActivityCompat;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class CallAudioModule extends ReactContextBaseJavaModule {
    private final ReactApplicationContext reactContext;
    private AudioRecord audioRecord;
    private boolean isRecording = false;
    private ExecutorService executorService;
    private CallStateReceiver callReceiver;

    private static final int SAMPLE_RATE = 16000;
    private static final int CHANNEL_CONFIG = AudioFormat.CHANNEL_IN_MONO;
    private static final int AUDIO_FORMAT = AudioFormat.ENCODING_PCM_16BIT;
    private static final int BUFFER_SIZE = AudioRecord.getMinBufferSize(SAMPLE_RATE, CHANNEL_CONFIG, AUDIO_FORMAT);

    public CallAudioModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
        this.executorService = Executors.newSingleThreadExecutor();
    }

    @Override
    public String getName() {
        return "CallAudioModule";
    }

    @ReactMethod
    public void startCallAudioStreaming(Promise promise) {
        try {
            if (!hasRecordPermission()) {
                promise.reject("PERMISSION_DENIED", "RECORD_AUDIO permission not granted");
                return;
            }

            if (isRecording) {
                promise.reject("ALREADY_RECORDING", "Audio recording already in progress");
                return;
            }

            // Register call state receiver
            registerCallReceiver();

            // Initialize audio recording
            audioRecord = new AudioRecord(
                MediaRecorder.AudioSource.VOICE_CALL,
                SAMPLE_RATE,
                CHANNEL_CONFIG,
                AUDIO_FORMAT,
                BUFFER_SIZE
            );

            if (audioRecord.getState() != AudioRecord.STATE_INITIALIZED) {
                promise.reject("INIT_FAILED", "Failed to initialize AudioRecord");
                return;
            }

            audioRecord.startRecording();
            isRecording = true;

            // Start streaming in background
            executorService.execute(this::streamAudioData);

            promise.resolve("Audio streaming started");

        } catch (Exception e) {
            promise.reject("START_FAILED", e.getMessage());
        }
    }

    @ReactMethod
    public void stopCallAudioStreaming(Promise promise) {
        try {
            if (!isRecording) {
                promise.resolve("Not currently recording");
                return;
            }

            isRecording = false;

            if (audioRecord != null) {
                audioRecord.stop();
                audioRecord.release();
                audioRecord = null;
            }

            unregisterCallReceiver();

            promise.resolve("Audio streaming stopped");

        } catch (Exception e) {
            promise.reject("STOP_FAILED", e.getMessage());
        }
    }

    @ReactMethod
    public void checkPermissions(Promise promise) {
        WritableMap result = Arguments.createMap();
        result.putBoolean("recordAudio", hasRecordPermission());
        result.putBoolean("readPhoneState", hasPhoneStatePermission());
        promise.resolve(result);
    }

    private boolean hasRecordPermission() {
        return ActivityCompat.checkSelfPermission(reactContext,
            Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasPhoneStatePermission() {
        return ActivityCompat.checkSelfPermission(reactContext,
            Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED;
    }

    private void streamAudioData() {
        byte[] buffer = new byte[BUFFER_SIZE];

        while (isRecording && audioRecord != null) {
            try {
                int read = audioRecord.read(buffer, 0, buffer.length);
                if (read > 0) {
                    // Send audio data to React Native
                    WritableMap params = Arguments.createMap();
                    params.putString("audioData", android.util.Base64.encodeToString(buffer, 0, read, android.util.Base64.NO_WRAP));
                    params.putInt("sampleRate", SAMPLE_RATE);
                    params.putDouble("timestamp", System.currentTimeMillis() / 1000.0);

                    reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("CallAudioData", params);
                }

                // Small delay to prevent overwhelming the system
                Thread.sleep(50);

            } catch (Exception e) {
                // Send error event
                WritableMap errorParams = Arguments.createMap();
                errorParams.putString("error", e.getMessage());
                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit("CallAudioError", errorParams);
                break;
            }
        }
    }

    private void registerCallReceiver() {
        callReceiver = new CallStateReceiver();
        IntentFilter filter = new IntentFilter();
        filter.addAction(TelephonyManager.ACTION_PHONE_STATE_CHANGED);
        reactContext.registerReceiver(callReceiver, filter);
    }

    private void unregisterCallReceiver() {
        if (callReceiver != null) {
            reactContext.unregisterReceiver(callReceiver);
            callReceiver = null;
        }
    }

    private class CallStateReceiver extends BroadcastReceiver {
        @Override
        public void onReceive(Context context, Intent intent) {
            String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);

            WritableMap params = Arguments.createMap();
            params.putString("callState", state != null ? state : "UNKNOWN");

            if (TelephonyManager.EXTRA_STATE_RINGING.equals(state)) {
                String incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
                params.putString("incomingNumber", incomingNumber);
            }

            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit("CallStateChanged", params);
        }
    }
}