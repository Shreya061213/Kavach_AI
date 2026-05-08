import asyncio
import json
import logging
from collections import deque
from typing import Optional

from fastapi import WebSocket

from app.ai_services.threat_fusion import threat_fusion_engine, FusionResult
from app.websocket.events import build_event

logger = logging.getLogger(__name__)


class AudioChunk:
    def __init__(self, data: bytes, timestamp: float, sequence_id: int):
        self.data = data
        self.timestamp = timestamp
        self.sequence_id = sequence_id


class RealtimeAudioPipeline:
    def __init__(self, websocket: WebSocket, buffer_size_seconds: float = 5.0, sample_rate: int = 16000):
        self.websocket = websocket
        self.sample_rate = sample_rate
        self.buffer_size_seconds = buffer_size_seconds
        self.max_buffer_samples = int(buffer_size_seconds * sample_rate)

        # Audio buffer
        self.audio_buffer: deque[bytes] = deque(maxlen=self.max_buffer_samples)

        # Processing state
        self.is_processing = False
        self.last_analysis_time = 0
        self.analysis_interval = 1.0  # Analyze every 1 second

        # Known speaker for verification
        self.known_speaker_id: Optional[str] = None

    async def process_audio_chunk(self, chunk_data: bytes, timestamp: float, sequence_id: int):
        """Process an incoming audio chunk."""
        # Add to buffer
        self.audio_buffer.append(chunk_data)

        # Check if we should run analysis
        current_time = asyncio.get_event_loop().time()
        if current_time - self.last_analysis_time >= self.analysis_interval and not self.is_processing:
            await self._run_analysis()

    async def _run_analysis(self):
        """Run threat analysis on accumulated audio."""
        if self.is_processing or not self.audio_buffer:
            return

        self.is_processing = True
        try:
            # Combine buffered audio
            combined_audio = b"".join(self.audio_buffer)

            if len(combined_audio) < self.sample_rate:  # Less than 1 second
                return

            # Run fusion analysis
            fusion_result = await threat_fusion_engine.fuse_signals(
                combined_audio,
                self.sample_rate,
                self.known_speaker_id
            )

            # Send results via WebSocket
            await self._send_analysis_results(fusion_result)

            self.last_analysis_time = asyncio.get_event_loop().time()

        except Exception as e:
            logger.error(f"Audio analysis failed: {e}")
        finally:
            self.is_processing = False

    async def _send_analysis_results(self, fusion_result: FusionResult):
        """Send analysis results to the client."""
        try:
            # Send threat update
            threat_event = build_event(
                "threat.update",
                "audio.stream",
                {
                    "source": "realtime_audio",
                    "score": fusion_result.overall_threat_score,
                    "level": fusion_result.threat_level,
                    "confidence": fusion_result.confidence,
                    "manipulation_signals": fusion_result.manipulation_signals,
                    "summary": fusion_result.summary,
                    "timestamp": asyncio.get_event_loop().time(),
                }
            )
            await self.websocket.send_json(threat_event)

            # Send individual signal breakdowns
            for module, signal in fusion_result.signals_breakdown.items():
                signal_event = build_event(
                    f"{module}.signal",
                    "audio.stream",
                    {
                        "score": signal.score,
                        "confidence": signal.confidence,
                        "signals": signal.signals,
                        "metadata": signal.metadata,
                        "timestamp": asyncio.get_event_loop().time(),
                    }
                )
                await self.websocket.send_json(signal_event)

            # Send coach message if threat level is high
            if fusion_result.threat_level in ["high", "critical"]:
                coach_message = self._generate_coach_message(fusion_result)
                coach_event = build_event(
                    "ai_coach_message",
                    "audio.stream",
                    {
                        "tone": "warning" if fusion_result.threat_level == "high" else "critical",
                        "message": coach_message,
                        "timestamp": asyncio.get_event_loop().time(),
                    }
                )
                await self.websocket.send_json(coach_event)

        except Exception as e:
            logger.error(f"Failed to send analysis results: {e}")

    def _generate_coach_message(self, fusion_result: FusionResult) -> str:
        """Generate AI coach message based on analysis."""
        signals = fusion_result.manipulation_signals

        if "urgency" in signals:
            return "Do not act on urgent requests. Scammers create false deadlines to pressure you."
        elif "authority_impersonation" in signals:
            return "Verify caller identity through official channels. Do not share sensitive information."
        elif "credential_harvest" in signals:
            return "Never share OTP, passwords, or PINs over phone. Use official apps only."
        elif "social_pressure" in signals:
            return "Be cautious of emotional manipulation. Verify emergency claims independently."
        elif "synthetic_voice" in signals:
            return "Voice analysis suggests potential deepfake. End call and verify through trusted means."
        elif "voice_mismatch" in signals:
            return "Caller voice does not match known contact. Verify identity before proceeding."
        else:
            return "Multiple threat indicators detected. Exercise extreme caution and verify independently."

    def set_known_speaker(self, speaker_id: str):
        """Set the known speaker for verification."""
        self.known_speaker_id = speaker_id

    def clear_buffer(self):
        """Clear the audio buffer."""
        self.audio_buffer.clear()

    async def shutdown(self):
        """Shutdown the pipeline."""
        self.clear_buffer()
        self.is_processing = False