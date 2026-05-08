"""
Risk Detection API Endpoints
Handles audio upload, text analysis, and history.
"""
import uuid
import json
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.services.whisper_service import transcribe_bytes, transcribe_text_mock
from app.services.risk_engine import analyze
from app.services.semantic_service import find_semantic_matches

router = APIRouter()

# ── In-memory history store (resets on server restart) ──────────────
_history: List[dict] = []

# ── Schemas ─────────────────────────────────────────────────────────
class TextAnalysisRequest(BaseModel):
    text: str

# ── Endpoints ────────────────────────────────────────────────────────

@router.post("/audio", summary="Upload audio and get risk analysis")
async def analyze_audio(file: UploadFile = File(...)):
    """
    Upload an audio file (wav/mp3/m4a/ogg).
    Transcribes with Whisper then runs full risk analysis pipeline.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    allowed = {".wav", ".mp3", ".m4a", ".ogg", ".webm", ".mp4"}
    ext = "." + file.filename.rsplit(".", 1)[-1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    audio_bytes = await file.read()
    whisper_result = transcribe_bytes(audio_bytes, filename=file.filename)

    transcript = whisper_result.get("transcript", "")
    if not transcript:
        raise HTTPException(status_code=422, detail="Could not transcribe audio")

    # Run semantic matching + risk engine
    semantic = find_semantic_matches(transcript)
    risk_result = analyze(transcript, semantic_matches=semantic)

    record = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat(),
        "source": "audio_upload",
        "filename": file.filename,
        "language": whisper_result.get("language", "en"),
        "duration": whisper_result.get("duration", 0),
        "whisper_segments": whisper_result.get("segments", []),
        "semantic_matches": semantic,
        **risk_result
    }
    _history.insert(0, record)

    return JSONResponse(content=record)


@router.post("/text", summary="Analyze raw transcript text")
async def analyze_text(body: TextAnalysisRequest):
    """
    Analyze a plain text transcript directly.
    Skips Whisper — useful for copy-paste or existing transcripts.
    """
    transcript = body.text.strip()
    if not transcript:
        raise HTTPException(status_code=400, detail="Empty text")

    semantic = find_semantic_matches(transcript)
    risk_result = analyze(transcript, semantic_matches=semantic)

    record = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat(),
        "source": "text_input",
        "filename": None,
        "language": "en",
        "duration": 0,
        "whisper_segments": [],
        "semantic_matches": semantic,
        **risk_result
    }
    _history.insert(0, record)

    return JSONResponse(content=record)


@router.get("/history", summary="Get recent analysis history")
async def get_history(limit: int = 50):
    """Returns the last N risk analysis records."""
    return JSONResponse(content={"history": _history[:limit], "total": len(_history)})


@router.get("/datasets", summary="View loaded risk datasets")
async def get_datasets():
    """Returns the keyword datasets for the Dataset Management page."""
    from app.services.risk_engine import HIGH_RISK_DATA, MEDIUM_RISK_DATA, LOW_RISK_DATA
    return JSONResponse(content={
        "high": HIGH_RISK_DATA,
        "medium": MEDIUM_RISK_DATA,
        "low": LOW_RISK_DATA,
    })
