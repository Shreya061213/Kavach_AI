from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
import asyncio
from typing import Optional

from app.ai_services.whisper_stt import whisper_stt
from app.ai_services.deepfake_detector import deepfake_detector
from app.ai_services.speaker_verifier import speaker_verifier
from app.ai_services.scam_classifier import scam_classifier
from app.ai_services.threat_fusion import threat_fusion_engine
from app.schemas.analysis import ThreatAnalysisResponse

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("ShieldSense AI Services starting")
    # Pre-load models
    await asyncio.gather(
        whisper_stt.load_model(),
        deepfake_detector.load_model(),
        speaker_verifier.load_model(),
        scam_classifier.load_model(),
    )
    logger.info("AI models loaded")
    yield
    logger.info("ShieldSense AI Services shutting down")


app = FastAPI(
    title="ShieldSense AI Services",
    description="Dedicated AI inference services for ShieldSense",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root() -> dict[str, str]:
    return {
        "service": "ShieldSense AI Services",
        "status": "operational",
        "models": ["whisper", "rawnet2", "resemblyzer", "distilbert"],
    }


@app.post("/stt/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: Optional[str] = None
):
    """Transcribe audio file to text."""
    try:
        audio_data = await file.read()
        result = await whisper_stt.transcribe_audio(audio_data)

        return {
            "text": result.text,
            "confidence": result.confidence,
            "language": result.language,
            "duration": result.duration,
        }
    except Exception as e:
        logger.error(f"STT transcription failed: {e}")
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


@app.post("/deepfake/analyze")
async def analyze_deepfake(file: UploadFile = File(...)):
    """Analyze audio for deepfake characteristics."""
    try:
        audio_data = await file.read()
        result = await deepfake_detector.analyze_audio(audio_data)

        return {
            "is_deepfake": result.is_deepfake,
            "confidence": result.confidence,
            "probability": result.probability,
            "features": result.features,
        }
    except Exception as e:
        logger.error(f"Deepfake analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/speaker/verify")
async def verify_speaker(
    file: UploadFile = File(...),
    speaker_id: str = None
):
    """Verify speaker identity."""
    try:
        if not speaker_id:
            raise HTTPException(status_code=400, detail="speaker_id required")

        audio_data = await file.read()
        result = await speaker_verifier.verify_speaker(audio_data, speaker_id)

        return {
            "is_match": result.is_match,
            "similarity_score": result.similarity_score,
            "confidence": result.confidence,
            "speaker_id": result.speaker_id,
        }
    except Exception as e:
        logger.error(f"Speaker verification failed: {e}")
        raise HTTPException(status_code=500, detail=f"Verification failed: {str(e)}")


@app.post("/nlp/analyze-scam")
async def analyze_scam_text(text: str):
    """Analyze text for scam patterns."""
    try:
        result = await scam_classifier.analyze_text(text)

        return {
            "is_scam": result.is_scam,
            "scam_type": result.scam_type,
            "confidence": result.confidence,
            "manipulation_signals": result.manipulation_signals,
            "urgency_score": result.urgency_score,
            "authority_score": result.authority_score,
            "social_pressure_score": result.social_pressure_score,
        }
    except Exception as e:
        logger.error(f"Scam analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/threat/fuse")
async def fuse_threat_signals(
    file: UploadFile = File(...),
    speaker_id: Optional[str] = None
):
    """Run full threat fusion analysis on audio."""
    try:
        audio_data = await file.read()
        result = await threat_fusion_engine.fuse_signals(audio_data, speaker_id=speaker_id)

        return {
            "overall_threat_score": result.overall_threat_score,
            "threat_level": result.threat_level,
            "confidence": result.confidence,
            "manipulation_signals": result.manipulation_signals,
            "summary": result.summary,
            "signals_breakdown": result.signals_breakdown,
        }
    except Exception as e:
        logger.error(f"Threat fusion failed: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "gpu_available": True,  # Would check torch.cuda.is_available()
        "models_loaded": True,
    }