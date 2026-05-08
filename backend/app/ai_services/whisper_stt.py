import asyncio
import io
import logging
from typing import Optional

import numpy as np

logger = logging.getLogger(__name__)

try:
    import torch
    import whisper
    WHISPER_AVAILABLE = True
except ImportError:
    WHISPER_AVAILABLE = False
    logger.warning("Whisper not available, using mock STT")

from pydantic import BaseModel


class TranscriptionResult(BaseModel):
    text: str
    confidence: float
    language: str
    duration: float


class WhisperSTT:
    def __init__(self, model_size: str = "base"):
        if not WHISPER_AVAILABLE:
            logger.warning("Using mock STT - Whisper not available")
            self.model_size = model_size
            self.model = None
            self.device = "cpu"
            return

        self.model_size = model_size
        self.model: Optional[whisper.Whisper] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Initializing Whisper {model_size} on {self.device}")

    async def load_model(self):
        """Load the Whisper model asynchronously."""
        if not WHISPER_AVAILABLE:
            logger.info("Mock STT ready (no model to load)")
            return

        if self.model is None:
            loop = asyncio.get_event_loop()
            self.model = await loop.run_in_executor(
                None, lambda: whisper.load_model(self.model_size, device=self.device)
            )
            logger.info(f"Whisper {self.model_size} model loaded")

    async def transcribe_audio(self, audio_data: bytes, sample_rate: int = 16000) -> TranscriptionResult:
        """Transcribe audio data to text."""
        if not WHISPER_AVAILABLE:
            # Mock transcription for demo purposes
            import random
            mock_texts = [
                "Hello, this is a test call.",
                "I need to verify your account information.",
                "Please provide your social security number.",
                "This is an automated voice message.",
                "Thank you for calling customer service."
            ]
            mock_text = random.choice(mock_texts)
            confidence = random.uniform(0.7, 0.95)
            duration = len(audio_data) / (sample_rate * 4)  # Rough estimate
            logger.info(f"Mock transcription: '{mock_text}'")
            return TranscriptionResult(
                text=mock_text,
                confidence=confidence,
                language="en",
                duration=duration
            )

        if self.model is None:
            await self.load_model()

        # Convert bytes to numpy array
        audio_np = np.frombuffer(audio_data, dtype=np.float32)

        # Ensure audio is in the right format
        if len(audio_np.shape) > 1:
            audio_np = audio_np.mean(axis=1)  # Convert to mono

        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, lambda: self.model.transcribe(audio_np, fp16=False))

        return TranscriptionResult(
            text=result["text"].strip(),
            confidence=result.get("confidence", 0.8),
            language=result.get("language", "en"),
            duration=len(audio_np) / sample_rate
        )

    async def transcribe_stream(self, audio_chunks: list[bytes], sample_rate: int = 16000) -> str:
        """Transcribe streaming audio chunks."""
        if not audio_chunks:
            return ""

        # Concatenate chunks
        combined_audio = b"".join(audio_chunks)
        result = await self.transcribe_audio(combined_audio, sample_rate)
        return result.text


# Global instance
whisper_stt = WhisperSTT()