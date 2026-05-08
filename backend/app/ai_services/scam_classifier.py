import asyncio
import logging
from typing import Optional

logger = logging.getLogger(__name__)

try:
    import torch
    from sentence_transformers import SentenceTransformer
    from transformers import pipeline
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False
    logger.warning("Transformers/sentence-transformers not available, using mock scam classifier")

from pydantic import BaseModel


class ScamAnalysisResult(BaseModel):
    is_scam: bool
    scam_type: str
    confidence: float
    manipulation_signals: list[str]
    urgency_score: float
    authority_score: float
    social_pressure_score: float


class ScamNLPClassifier:
    def __init__(self):
        if not TRANSFORMERS_AVAILABLE:
            logger.warning("Using mock scam classifier - transformers not available")
            self.classifier = None
            self.embedder = None
            self.device = "cpu"
            return

        self.classifier: Optional[pipeline] = None
        self.embedder: Optional[SentenceTransformer] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Initializing Scam NLP Classifier on {self.device}")

    async def load_model(self):
        """Load the NLP models."""
        if not TRANSFORMERS_AVAILABLE:
            logger.info("Mock scam classifier ready (no model to load)")
            return

        if self.classifier is None:
            loop = asyncio.get_event_loop()
            # Using DistilBERT for classification
            self.classifier = await loop.run_in_executor(
                None, lambda: pipeline(
                    "text-classification",
                    model="distilbert-base-uncased-finetuned-sst-2-english",
                    device=0 if self.device == "cuda" else -1
                )
            )

            # Sentence transformer for embeddings
            self.embedder = await loop.run_in_executor(
                None, lambda: SentenceTransformer('all-MiniLM-L6-v2', device=self.device)
            )
            logger.info("NLP models loaded")

    async def analyze_text(self, text: str) -> ScamAnalysisResult:
        """Analyze text for scam patterns and manipulation signals."""
        if not TRANSFORMERS_AVAILABLE:
            # Mock analysis for demo purposes
            import random
            manipulation_signals = ["urgency", "authority_claims", "personal_info_request"]
            if "please" in text.lower() or "verify" in text.lower():
                manipulation_signals.append("social_proof")

            urgency_score = random.uniform(0.3, 0.8) if "urgent" in text.lower() or "now" in text.lower() else random.uniform(0.1, 0.4)
            authority_score = random.uniform(0.4, 0.9) if "official" in text.lower() or "bank" in text.lower() else random.uniform(0.1, 0.5)
            social_pressure_score = random.uniform(0.2, 0.7) if "please" in text.lower() or "help" in text.lower() else random.uniform(0.0, 0.3)

            scam_indicators = len(manipulation_signals) + urgency_score + authority_score + social_pressure_score
            is_scam = scam_indicators > 2.0
            scam_type = "phishing" if "account" in text.lower() else "general_scam"
            confidence = min(scam_indicators / 5.0, 1.0)

            logger.info(f"Mock scam analysis: is_scam={is_scam}, confidence={confidence:.3f}")
            return ScamAnalysisResult(
                is_scam=is_scam,
                scam_type=scam_type,
                confidence=confidence,
                manipulation_signals=manipulation_signals,
                urgency_score=urgency_score,
                authority_score=authority_score,
                social_pressure_score=social_pressure_score
            )

        if self.classifier is None:
            await self.load_model()

        # Classify sentiment (proxy for scam detection)
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, lambda: self.classifier(text)[0])

        # Extract manipulation signals from text
        manipulation_signals = self._extract_manipulation_signals(text)

        # Calculate scores
        urgency_score = self._calculate_urgency_score(text)
        authority_score = self._calculate_authority_score(text)
        social_pressure_score = self._calculate_social_pressure_score(text)

        # Determine scam likelihood
        scam_indicators = len(manipulation_signals) + urgency_score + authority_score + social_pressure_score
        is_scam = scam_indicators > 2.0

        # Determine scam type
        scam_type = self._classify_scam_type(text, manipulation_signals)

        confidence = min(scam_indicators / 5.0, 1.0)

        return ScamAnalysisResult(
            is_scam=is_scam,
            scam_type=scam_type,
            confidence=confidence,
            manipulation_signals=manipulation_signals,
            urgency_score=urgency_score,
            authority_score=authority_score,
            social_pressure_score=social_pressure_score
        )

    def _extract_manipulation_signals(self, text: str) -> list[str]:
        """Extract manipulation signals from text."""
        signals = []
        text_lower = text.lower()

        # Urgency signals
        urgency_words = ["urgent", "immediately", "now", "quickly", "deadline", "expires", "limited time"]
        if any(word in text_lower for word in urgency_words):
            signals.append("urgency")

        # Authority signals
        authority_words = ["police", "bank", "government", "official", "authority", "irs", "fbi"]
        if any(word in text_lower for word in authority_words):
            signals.append("authority_impersonation")

        # Social pressure
        pressure_words = ["family", "children", "emergency", "help", "trouble", "danger"]
        if any(word in text_lower for word in pressure_words):
            signals.append("social_pressure")

        # Credential harvesting
        credential_words = ["otp", "password", "pin", "code", "verify", "confirm"]
        if any(word in text_lower for word in credential_words):
            signals.append("credential_harvest")

        # Fear appeals
        fear_words = ["arrest", "legal action", "suspended", "blocked", "problem"]
        if any(word in text_lower for word in fear_words):
            signals.append("fear_appeal")

        return signals

    def _calculate_urgency_score(self, text: str) -> float:
        """Calculate urgency manipulation score."""
        urgency_indicators = ["urgent", "immediately", "now", "asap", "deadline", "expires"]
        return min(text.lower().count(word) * 0.3 for word in urgency_indicators if word in text.lower()) or 0.0

    def _calculate_authority_score(self, text: str) -> float:
        """Calculate authority impersonation score."""
        authority_indicators = ["police", "bank", "government", "official", "irs", "fbi", "court"]
        return min(text.lower().count(word) * 0.4 for word in authority_indicators if word in text.lower()) or 0.0

    def _calculate_social_pressure_score(self, text: str) -> float:
        """Calculate social pressure score."""
        pressure_indicators = ["family", "children", "emergency", "help needed", "in trouble"]
        return min(text.lower().count(word) * 0.35 for word in pressure_indicators if word in text.lower()) or 0.0

    def _classify_scam_type(self, text: str, signals: list[str]) -> str:
        """Classify the type of scam."""
        text_lower = text.lower()

        if "otp" in text_lower or "password" in text_lower:
            return "credential_phishing"
        elif "police" in text_lower or "arrest" in text_lower:
            return "authority_impersonation"
        elif "bank" in text_lower or "account" in text_lower:
            return "financial_fraud"
        elif "family" in text_lower or "emergency" in text_lower:
            return "social_engineering"
        elif "prize" in text_lower or "winner" in text_lower:
            return "lottery_scam"
        else:
            return "general_manipulation"


# Global instance
scam_classifier = ScamNLPClassifier()