try:
    from app.ai_services.threat_fusion import threat_fusion_engine
    AI_AVAILABLE = True
except ImportError:
    AI_AVAILABLE = False

from app.schemas.analysis import ThreatAnalysisResponse


class ThreatOrchestrator:
    def __init__(self) -> None:
        if AI_AVAILABLE:
            self.fusion_engine = threat_fusion_engine
        else:
            # Fallback to mock engines
            from app.threat_engine.mock_engines import MockSMSAnalyzer, MockVoiceAnalyzer
            self.sms_analyzer = MockSMSAnalyzer()
            self.voice_analyzer = MockVoiceAnalyzer()

    async def analyze_sms(self, text: str, sender: str) -> ThreatAnalysisResponse:
        if AI_AVAILABLE:
            # For SMS, we only have text, so we'll use NLP analysis
            try:
                from app.ai_services.scam_classifier import scam_classifier
                nlp_result = await scam_classifier.analyze_text(text)
                return ThreatAnalysisResponse(
                    source="sms",
                    threat_score=int(nlp_result.confidence * 100),
                    threat_level="high" if nlp_result.is_scam else "low",
                    manipulation_signals=nlp_result.manipulation_signals,
                    summary=f"AI SMS analysis: {nlp_result.scam_type} detected with {nlp_result.confidence:.2f} confidence.",
                )
            except ImportError:
                pass

        # Fallback to mock
        return await self.sms_analyzer.analyze(text, sender)

    async def analyze_voice(self, transcript: str, caller_id: str) -> ThreatAnalysisResponse:
        if AI_AVAILABLE:
            # For voice analysis with transcript, use NLP analysis
            try:
                from app.ai_services.scam_classifier import scam_classifier
                nlp_result = await scam_classifier.analyze_text(transcript)
                return ThreatAnalysisResponse(
                    source="voice",
                    threat_score=int(nlp_result.confidence * 100),
                    threat_level="critical" if nlp_result.is_scam and nlp_result.confidence > 0.8 else "high" if nlp_result.is_scam else "medium",
                    manipulation_signals=nlp_result.manipulation_signals,
                    summary=f"AI voice analysis: {nlp_result.scam_type} detected with {nlp_result.confidence:.2f} confidence.",
                )
            except ImportError:
                pass

        # Fallback to mock
        return await self.voice_analyzer.analyze(transcript, caller_id)

    async def analyze_audio_stream(self, audio_data: bytes, sample_rate: int = 16000, known_speaker_id: str = None) -> ThreatAnalysisResponse:
        if AI_AVAILABLE:
            try:
                """Analyze raw audio data using full AI pipeline."""
                fusion_result = await self.fusion_engine.fuse_signals(audio_data, sample_rate, known_speaker_id)
                return ThreatAnalysisResponse(
                    source="audio_stream",
                    threat_score=int(fusion_result.overall_threat_score),
                    threat_level=fusion_result.threat_level,
                    manipulation_signals=fusion_result.manipulation_signals,
                    summary=fusion_result.summary,
                )
            except ImportError:
                pass

        # Mock response for audio stream
        return ThreatAnalysisResponse(
            source="audio_stream",
            threat_score=45,
            threat_level="medium",
            manipulation_signals=["voice_analysis_pending"],
            summary="Mock audio analysis - AI services not available. Install PyTorch and AI dependencies for real analysis.",
        )


threat_orchestrator = ThreatOrchestrator()
