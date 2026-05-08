from fastapi import APIRouter

from app.schemas.analysis import AnalyzeSMSRequest, AnalyzeVoiceRequest, ThreatAnalysisResponse
from app.threat_engine.orchestrator import threat_orchestrator

router = APIRouter()


@router.post("/sms", response_model=ThreatAnalysisResponse)
async def analyze_sms(payload: AnalyzeSMSRequest) -> ThreatAnalysisResponse:
    return await threat_orchestrator.analyze_sms(payload.message, payload.sender)


@router.post("/voice", response_model=ThreatAnalysisResponse)
async def analyze_voice(payload: AnalyzeVoiceRequest) -> ThreatAnalysisResponse:
    return await threat_orchestrator.analyze_voice(payload.transcript, payload.caller_id)
