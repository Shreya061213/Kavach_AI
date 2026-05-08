import asyncio
import logging
from typing import Optional

from pydantic import BaseModel

from app.ai_services.deepfake_detector import DeepfakeResult, deepfake_detector
from app.ai_services.scam_classifier import ScamAnalysisResult, scam_classifier
from app.ai_services.speaker_verifier import SpeakerVerificationResult, speaker_verifier
from app.ai_services.whisper_stt import TranscriptionResult, whisper_stt
from app.schemas.analysis import ThreatAnalysisResponse

logger = logging.getLogger(__name__)


class ThreatSignal(BaseModel):
    source: str
    score: float
    confidence: float
    signals: list[str]
    metadata: dict = {}


class FusionResult(BaseModel):
    overall_threat_score: float
    threat_level: str
    confidence: float
    manipulation_signals: list[str]
    summary: str
    signals_breakdown: dict[str, ThreatSignal]


class ThreatFusionEngine:
    def __init__(self):
        # Weights for different AI modules
        self.weights = {
            "stt": 0.1,  # Transcription quality affects overall analysis
            "deepfake": 0.3,  # High weight for synthetic voice detection
            "speaker_verification": 0.2,  # Important for known contacts
            "nlp_scam": 0.4,  # Primary scam detection
        }

    async def fuse_signals(
        self,
        audio_data: bytes,
        sample_rate: int = 16000,
        known_speaker_id: Optional[str] = None
    ) -> FusionResult:
        """Fuse signals from all AI modules for comprehensive threat analysis."""

        # Run all AI analyses in parallel
        tasks = [
            self._analyze_stt(audio_data, sample_rate),
            self._analyze_deepfake(audio_data, sample_rate),
            self._analyze_speaker(audio_data, sample_rate, known_speaker_id),
            self._analyze_nlp(audio_data, sample_rate),
        ]

        results = await asyncio.gather(*tasks, return_exceptions=True)

        # Extract results
        stt_result, deepfake_result, speaker_result, nlp_result = results

        # Handle exceptions
        if isinstance(stt_result, Exception):
            logger.error(f"STT analysis failed: {stt_result}")
            stt_result = None
        if isinstance(deepfake_result, Exception):
            logger.error(f"Deepfake analysis failed: {deepfake_result}")
            deepfake_result = None
        if isinstance(speaker_result, Exception):
            logger.error(f"Speaker verification failed: {speaker_result}")
            speaker_result = None
        if isinstance(nlp_result, Exception):
            logger.error(f"NLP analysis failed: {nlp_result}")
            nlp_result = None

        # Build signals breakdown
        signals_breakdown = {}

        # STT Signal
        if stt_result:
            signals_breakdown["stt"] = ThreatSignal(
                source="speech_to_text",
                score=stt_result.confidence * 100,  # Convert to 0-100 scale
                confidence=stt_result.confidence,
                signals=["transcription_quality"],
                metadata={"language": stt_result.language, "duration": stt_result.duration}
            )

        # Deepfake Signal
        if deepfake_result:
            signals_breakdown["deepfake"] = ThreatSignal(
                source="deepfake_detection",
                score=deepfake_result.probability * 100,
                confidence=deepfake_result.confidence,
                signals=["synthetic_voice"] if deepfake_result.is_deepfake else [],
                metadata=deepfake_result.features
            )

        # Speaker Verification Signal
        if speaker_result:
            score = speaker_result.similarity_score * 100 if speaker_result.is_match else (1 - speaker_result.similarity_score) * 100
            signals_breakdown["speaker_verification"] = ThreatSignal(
                source="speaker_verification",
                score=score,
                confidence=speaker_result.confidence,
                signals=["voice_mismatch"] if not speaker_result.is_match else ["voice_match"],
                metadata={"speaker_id": speaker_result.speaker_id}
            )

        # NLP Scam Signal
        if nlp_result:
            signals_breakdown["nlp_scam"] = ThreatSignal(
                source="scam_classification",
                score=100 if nlp_result.is_scam else 20,  # Base score for scam detection
                confidence=nlp_result.confidence,
                signals=nlp_result.manipulation_signals,
                metadata={
                    "scam_type": nlp_result.scam_type,
                    "urgency_score": nlp_result.urgency_score,
                    "authority_score": nlp_result.authority_score,
                    "social_pressure_score": nlp_result.social_pressure_score
                }
            )

        # Calculate weighted overall score
        overall_score = self._calculate_weighted_score(signals_breakdown)

        # Determine threat level
        threat_level = self._determine_threat_level(overall_score)

        # Aggregate manipulation signals
        manipulation_signals = []
        for signal in signals_breakdown.values():
            manipulation_signals.extend(signal.signals)
        manipulation_signals = list(set(manipulation_signals))  # Remove duplicates

        # Calculate confidence (average of individual confidences)
        confidences = [s.confidence for s in signals_breakdown.values() if s.confidence > 0]
        overall_confidence = sum(confidences) / len(confidences) if confidences else 0.5

        # Generate summary
        summary = self._generate_summary(signals_breakdown, overall_score, threat_level)

        return FusionResult(
            overall_threat_score=overall_score,
            threat_level=threat_level,
            confidence=overall_confidence,
            manipulation_signals=manipulation_signals,
            summary=summary,
            signals_breakdown=signals_breakdown
        )

    async def _analyze_stt(self, audio_data: bytes, sample_rate: int) -> TranscriptionResult:
        """Analyze speech-to-text."""
        return await whisper_stt.transcribe_audio(audio_data, sample_rate)

    async def _analyze_deepfake(self, audio_data: bytes, sample_rate: int) -> DeepfakeResult:
        """Analyze for deepfake characteristics."""
        return await deepfake_detector.analyze_audio(audio_data, sample_rate)

    async def _analyze_speaker(self, audio_data: bytes, sample_rate: int, known_speaker_id: Optional[str]) -> Optional[SpeakerVerificationResult]:
        """Analyze speaker verification."""
        if not known_speaker_id:
            return None
        return await speaker_verifier.verify_speaker(audio_data, known_speaker_id, sample_rate)

    async def _analyze_nlp(self, audio_data: bytes, sample_rate: int) -> ScamAnalysisResult:
        """Analyze transcript for scam patterns."""
        # First get transcription
        transcript_result = await self._analyze_stt(audio_data, sample_rate)
        if not transcript_result or not transcript_result.text.strip():
            # Fallback analysis without transcript
            return ScamAnalysisResult(
                is_scam=False,
                scam_type="unknown",
                confidence=0.0,
                manipulation_signals=[],
                urgency_score=0.0,
                authority_score=0.0,
                social_pressure_score=0.0
            )

        # Analyze the transcript
        return await scam_classifier.analyze_text(transcript_result.text)

    def _calculate_weighted_score(self, signals_breakdown: dict[str, ThreatSignal]) -> float:
        """Calculate weighted threat score."""
        total_weight = 0
        weighted_sum = 0

        for module, signal in signals_breakdown.items():
            if module in self.weights:
                weight = self.weights[module]
                weighted_sum += signal.score * weight
                total_weight += weight

        return weighted_sum / total_weight if total_weight > 0 else 50.0  # Default medium score

    def _determine_threat_level(self, score: float) -> str:
        """Determine threat level from score."""
        if score >= 80:
            return "critical"
        elif score >= 65:
            return "high"
        elif score >= 45:
            return "medium"
        elif score >= 25:
            return "low"
        else:
            return "safe"

    def _generate_summary(self, signals_breakdown: dict[str, ThreatSignal], score: float, level: str) -> str:
        """Generate a human-readable summary."""
        parts = []

        if "deepfake" in signals_breakdown and signals_breakdown["deepfake"].score > 50:
            parts.append("Synthetic voice markers detected")

        if "speaker_verification" in signals_breakdown:
            signal = signals_breakdown["speaker_verification"]
            if signal.signals == ["voice_mismatch"]:
                parts.append("Voice does not match known speaker")
            elif signal.signals == ["voice_match"]:
                parts.append("Voice matches known speaker")

        if "nlp_scam" in signals_breakdown:
            nlp_meta = signals_breakdown["nlp_scam"].metadata
            scam_type = nlp_meta.get("scam_type", "unknown")
            if scam_type != "unknown":
                parts.append(f"Potential {scam_type.replace('_', ' ')} detected")

        if not parts:
            parts.append("No significant threats detected")

        summary = ". ".join(parts)
        return f"Threat analysis complete. Score: {score:.1f}/100 ({level}). {summary}."


# Global instance
threat_fusion_engine = ThreatFusionEngine()