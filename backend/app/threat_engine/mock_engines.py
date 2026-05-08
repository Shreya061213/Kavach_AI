from app.schemas.analysis import ThreatAnalysisResponse
from app.threat_engine.interfaces import ThreatAnalyzer


class MockSMSAnalyzer(ThreatAnalyzer):
    async def analyze(self, content: str, source_id: str) -> ThreatAnalysisResponse:
        score = 32 + min(content.lower().count("urgent") * 18, 55)
        return ThreatAnalysisResponse(
            source="sms",
            threat_score=score,
            threat_level="high" if score >= 70 else "medium",
            manipulation_signals=["urgency", "authority_impersonation"] if score >= 70 else ["social_pressure"],
            summary=f"Mock SMS engine analyzed sender={source_id}.",
        )


class MockVoiceAnalyzer(ThreatAnalyzer):
    async def analyze(self, content: str, source_id: str) -> ThreatAnalysisResponse:
        score = 28 + min(content.lower().count("otp") * 22, 60)
        return ThreatAnalysisResponse(
            source="voice",
            threat_score=score,
            threat_level="critical" if score >= 80 else "high" if score >= 65 else "medium",
            manipulation_signals=["credential_harvest", "fear_appeal"] if score >= 65 else ["coercion"],
            summary=f"Mock voice engine analyzed caller={source_id}.",
        )
