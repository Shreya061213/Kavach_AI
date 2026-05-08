from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field
from pgvector.sqlalchemy import Vector


# Voice Embeddings Table
class VoiceEmbedding(BaseModel):
    id: str = Field(..., description="Unique embedding ID")
    user_id: str = Field(..., description="User who owns this embedding")
    speaker_name: str = Field(..., description="Name of the speaker (e.g., 'mom', 'dad')")
    embedding: List[float] = Field(..., description="Voice embedding vector")
    sample_count: int = Field(default=1, description="Number of samples used to create embedding")
    confidence_score: float = Field(default=1.0, description="Confidence in the embedding")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# Transcript Embeddings Table
class TranscriptEmbedding(BaseModel):
    id: str = Field(..., description="Unique embedding ID")
    transcript_text: str = Field(..., description="Original transcript text")
    embedding: List[float] = Field(..., description="Text embedding vector")
    language: str = Field(default="en", description="Language of the transcript")
    source: str = Field(..., description="Source of the transcript (call, sms, etc.)")
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Threat History Table
class ThreatAnalysis(BaseModel):
    id: str = Field(..., description="Unique analysis ID")
    user_id: str = Field(..., description="User who initiated the analysis")
    source: str = Field(..., description="Analysis source (voice, sms, audio_stream)")
    threat_score: float = Field(..., description="Overall threat score 0-100")
    threat_level: str = Field(..., description="Threat level (safe, low, medium, high, critical)")
    confidence: float = Field(..., description="Analysis confidence 0-1")
    manipulation_signals: List[str] = Field(default_factory=list, description="Detected manipulation signals")
    scam_type: Optional[str] = Field(None, description="Type of scam detected")
    transcript: Optional[str] = Field(None, description="Transcript if available")
    caller_id: Optional[str] = Field(None, description="Caller ID if applicable")
    duration_seconds: Optional[float] = Field(None, description="Audio duration in seconds")
    deepfake_probability: Optional[float] = Field(None, description="Deepfake detection probability")
    speaker_match: Optional[bool] = Field(None, description="Whether speaker was verified")
    speaker_similarity: Optional[float] = Field(None, description="Speaker similarity score")
    ai_signals_breakdown: dict = Field(default_factory=dict, description="Detailed AI module signals")
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Scam Patterns Table
class ScamPattern(BaseModel):
    id: str = Field(..., description="Unique pattern ID")
    pattern_type: str = Field(..., description="Type of pattern (text, voice, behavioral)")
    category: str = Field(..., description="Scam category (phishing, impersonation, etc.)")
    keywords: List[str] = Field(default_factory=list, description="Keywords associated with this pattern")
    embedding: Optional[List[float]] = Field(None, description="Pattern embedding vector")
    severity_score: float = Field(default=0.5, description="Pattern severity 0-1")
    frequency_count: int = Field(default=1, description="How often this pattern has been detected")
    first_seen: datetime = Field(default_factory=datetime.utcnow)
    last_seen: datetime = Field(default_factory=datetime.utcnow)
    active: bool = Field(default=True, description="Whether this pattern is still active")


# User Trust Scores Table
class UserTrustScore(BaseModel):
    id: str = Field(..., description="Unique score ID")
    user_id: str = Field(..., description="User ID")
    overall_trust: float = Field(default=0.5, description="Overall trust score 0-1")
    voice_trust: float = Field(default=0.5, description="Voice verification trust")
    behavioral_trust: float = Field(default=0.5, description="Behavioral pattern trust")
    network_trust: float = Field(default=0.5, description="Network/contact trust")
    last_call_score: Optional[float] = Field(None, description="Score from last call")
    total_calls_analyzed: int = Field(default=0, description="Total calls analyzed")
    false_positive_count: int = Field(default=0, description="Number of false positives")
    updated_at: datetime = Field(default_factory=datetime.utcnow)


# Analytics Views/Models
class ThreatAnalytics(BaseModel):
    total_analyses: int
    threat_distribution: dict  # threat_level -> count
    scam_type_distribution: dict  # scam_type -> count
    manipulation_signal_frequency: dict  # signal -> count
    average_threat_score: float
    peak_threat_hours: List[int]  # Hours with highest threat activity
    top_scam_categories: List[str]


class RealtimeDashboardData(BaseModel):
    active_streams: int
    current_threat_level: str
    recent_threats: List[ThreatAnalysis]
    trust_score_trend: List[float]  # Last 24 hours
    top_manipulation_signals: List[str]