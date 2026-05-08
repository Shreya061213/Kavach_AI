from pydantic import BaseModel, Field


class AnalyzeSMSRequest(BaseModel):
    message: str = Field(min_length=3)
    sender: str = "unknown"


class AnalyzeVoiceRequest(BaseModel):
    transcript: str = Field(min_length=3)
    caller_id: str = "unknown"


class ThreatAnalysisResponse(BaseModel):
    source: str
    threat_score: int
    threat_level: str
    manipulation_signals: list[str]
    summary: str
