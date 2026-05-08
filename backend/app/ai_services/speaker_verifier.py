import asyncio
import logging
from typing import Optional

import numpy as np

logger = logging.getLogger(__name__)

try:
    import torch
    from resemblyzer import VoiceEncoder, preprocess_wav
    RESEMBLIZER_AVAILABLE = True
except ImportError:
    RESEMBLIZER_AVAILABLE = False
    logger.warning("Resemblyzer not available, using mock speaker verifier")

from pydantic import BaseModel


class SpeakerVerificationResult(BaseModel):
    is_match: bool
    similarity_score: float
    confidence: float
    speaker_id: Optional[str] = None


class ResemblyzerSpeakerVerifier:
    def __init__(self):
        if not RESEMBLIZER_AVAILABLE:
            logger.warning("Using mock speaker verifier - Resemblyzer not available")
            self.encoder = None
            self.device = "cpu"
            self.known_embeddings = {}
            return

        self.encoder: Optional[VoiceEncoder] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.known_embeddings: dict[str, np.ndarray] = {}  # speaker_id -> embedding
        logger.info(f"Initializing Resemblyzer on {self.device}")

    async def load_model(self):
        """Load the Resemblyzer voice encoder."""
        if not RESEMBLIZER_AVAILABLE:
            logger.info("Mock speaker verifier ready (no model to load)")
            return

        if self.encoder is None:
            loop = asyncio.get_event_loop()
            self.encoder = await loop.run_in_executor(None, VoiceEncoder)
            logger.info("Resemblyzer model loaded")

    async def extract_embedding(self, audio_data: bytes, sample_rate: int = 16000) -> np.ndarray:
        """Extract voice embedding from audio."""
        if not RESEMBLIZER_AVAILABLE:
            # Mock embedding for demo purposes
            import random
            return np.random.rand(256).astype(np.float32)  # Mock 256-dim embedding

        if self.encoder is None:
            await self.load_model()

        # Convert bytes to numpy array
        audio_np = np.frombuffer(audio_data, dtype=np.float32)

        # Ensure mono audio
        if len(audio_np.shape) > 1:
            audio_np = audio_np.mean(axis=1)

        # Preprocess audio
        loop = asyncio.get_event_loop()
        wav = await loop.run_in_executor(None, lambda: preprocess_wav(audio_np))

        # Extract embedding
        embedding = self.encoder.embed_utterance(wav)
        return embedding

    async def verify_speaker(self, audio_data: bytes, known_speaker_id: str, sample_rate: int = 16000) -> SpeakerVerificationResult:
        """Verify if the audio matches a known speaker."""
        if not RESEMBLIZER_AVAILABLE:
            # Mock verification for demo purposes
            import random
            similarity = random.uniform(0.3, 0.9)
            is_match = similarity > 0.75
            confidence = abs(similarity - 0.5) * 2
            logger.info(f"Mock speaker verification: similarity={similarity:.3f}, is_match={is_match}")
            return SpeakerVerificationResult(
                is_match=is_match,
                similarity_score=similarity,
                confidence=confidence,
                speaker_id=known_speaker_id if is_match else None
            )

        if known_speaker_id not in self.known_embeddings:
            return SpeakerVerificationResult(
                is_match=False,
                similarity_score=0.0,
                confidence=0.0,
                speaker_id=None
            )

        # Extract embedding from current audio
        current_embedding = await self.extract_embedding(audio_data, sample_rate)
        known_embedding = self.known_embeddings[known_speaker_id]

        # Calculate cosine similarity
        similarity = np.dot(current_embedding, known_embedding) / (
            np.linalg.norm(current_embedding) * np.linalg.norm(known_embedding)
        )

        # Determine match based on threshold
        threshold = 0.75  # Configurable threshold
        is_match = similarity > threshold

        return SpeakerVerificationResult(
            is_match=is_match,
            similarity_score=float(similarity),
            confidence=float(abs(similarity - 0.5) * 2),  # Confidence based on distance from 0.5
            speaker_id=known_speaker_id if is_match else None
        )

    async def detect_voice_clone(self, audio_data: bytes, sample_rate: int = 16000) -> bool:
        """Detect if the voice might be cloned/synthetic."""
        # Extract embedding
        embedding = await self.extract_embedding(audio_data, sample_rate)

        # Check against all known speakers
        if not self.known_embeddings:
            return False

        max_similarity = 0.0
        for speaker_id, known_emb in self.known_embeddings.items():
            similarity = np.dot(embedding, known_emb) / (
                np.linalg.norm(embedding) * np.linalg.norm(known_emb)
            )
            max_similarity = max(max_similarity, similarity)

        # If similarity is too high but not exact (indicating potential clone)
        # This is a simplified heuristic
        return max_similarity > 0.9 and max_similarity < 0.95

    def register_speaker(self, speaker_id: str, embedding: np.ndarray):
        """Register a known speaker embedding."""
        self.known_embeddings[speaker_id] = embedding

    def get_known_speakers(self) -> list[str]:
        """Get list of known speaker IDs."""
        return list(self.known_embeddings.keys())


# Global instance
speaker_verifier = ResemblyzerSpeakerVerifier()