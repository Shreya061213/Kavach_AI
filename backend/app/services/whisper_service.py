"""
Whisper Speech-to-Text Service for ShieldSense
Handles audio file transcription and streaming.
"""
import io
import os
import tempfile
from typing import Optional

# Lazy load whisper to avoid startup delays
_whisper_model = None

def _get_whisper():
    global _whisper_model
    if _whisper_model is None:
        try:
            import whisper
            _whisper_model = whisper.load_model("base")
            print("[WhisperService] Loaded Whisper 'base' model")
        except Exception as e:
            print(f"[WhisperService] Warning: Could not load Whisper: {e}")
            _whisper_model = None
    return _whisper_model

def transcribe_bytes(audio_bytes: bytes, filename: str = "audio.wav") -> dict:
    """
    Transcribe raw audio bytes using Whisper.
    Returns: { transcript, language, duration, segments }
    """
    model = _get_whisper()

    if model is None:
        # Fallback: return mock transcript for demo purposes
        return {
            "transcript": "Whisper model not available. Please check your PyTorch installation.",
            "language": "en",
            "duration": 0,
            "segments": []
        }

    suffix = os.path.splitext(filename)[-1] or ".wav"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        result = model.transcribe(tmp_path, fp16=False, language=None)
        return {
            "transcript": result.get("text", "").strip(),
            "language": result.get("language", "en"),
            "duration": round(result.get("segments", [{}])[-1].get("end", 0) if result.get("segments") else 0, 2),
            "segments": [
                {
                    "id": s.get("id"),
                    "start": round(s.get("start", 0), 2),
                    "end":   round(s.get("end", 0), 2),
                    "text":  s.get("text", "").strip()
                }
                for s in result.get("segments", [])
            ]
        }
    except Exception as e:
        return {"transcript": f"Transcription error: {str(e)}", "language": "en", "duration": 0, "segments": []}
    finally:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass

def transcribe_text_mock(text: str) -> dict:
    """Passthrough for already-transcribed text (for /analyze/text endpoint)."""
    return {
        "transcript": text,
        "language": "en",
        "duration": 0,
        "segments": [{"id": 0, "start": 0.0, "end": 0.0, "text": text}]
    }
