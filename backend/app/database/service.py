import json
import logging
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta

from app.database.models import (
    VoiceEmbedding, TranscriptEmbedding, ThreatAnalysis,
    ScamPattern, UserTrustScore, ThreatAnalytics, RealtimeDashboardData
)
from app.database.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)


class DatabaseService:
    def __init__(self):
        self.client = get_supabase_client()

    # Voice Embeddings
    async def store_voice_embedding(self, embedding: VoiceEmbedding) -> bool:
        """Store a voice embedding."""
        try:
            data = embedding.dict()
            data["embedding"] = json.dumps(data["embedding"])  # Convert list to JSON
            result = self.client.table("voice_embeddings").insert(data).execute()
            return len(result.data) > 0
        except Exception as e:
            logger.error(f"Failed to store voice embedding: {e}")
            return False

    async def get_voice_embedding(self, user_id: str, speaker_name: str) -> Optional[VoiceEmbedding]:
        """Retrieve a voice embedding."""
        try:
            result = self.client.table("voice_embeddings").select("*").eq("user_id", user_id).eq("speaker_name", speaker_name).execute()
            if result.data:
                data = result.data[0]
                data["embedding"] = json.loads(data["embedding"])  # Convert JSON back to list
                return VoiceEmbedding(**data)
            return None
        except Exception as e:
            logger.error(f"Failed to get voice embedding: {e}")
            return None

    async def search_similar_embeddings(self, query_embedding: List[float], user_id: str, limit: int = 5) -> List[VoiceEmbedding]:
        """Search for similar voice embeddings using vector similarity."""
        try:
            # Using Supabase's vector search
            result = self.client.rpc("search_voice_embeddings", {
                "query_embedding": query_embedding,
                "user_id": user_id,
                "limit": limit
            }).execute()

            embeddings = []
            for data in result.data:
                data["embedding"] = json.loads(data["embedding"])
                embeddings.append(VoiceEmbedding(**data))
            return embeddings
        except Exception as e:
            logger.error(f"Failed to search voice embeddings: {e}")
            return []

    # Threat Analysis History
    async def store_threat_analysis(self, analysis: ThreatAnalysis) -> bool:
        """Store a threat analysis record."""
        try:
            data = analysis.dict()
            data["manipulation_signals"] = json.dumps(data["manipulation_signals"])
            data["ai_signals_breakdown"] = json.dumps(data["ai_signals_breakdown"])
            result = self.client.table("threat_analyses").insert(data).execute()
            return len(result.data) > 0
        except Exception as e:
            logger.error(f"Failed to store threat analysis: {e}")
            return False

    async def get_user_threat_history(self, user_id: str, limit: int = 50) -> List[ThreatAnalysis]:
        """Get threat analysis history for a user."""
        try:
            result = self.client.table("threat_analyses").select("*").eq("user_id", user_id).order("created_at", desc=True).limit(limit).execute()
            analyses = []
            for data in result.data:
                data["manipulation_signals"] = json.loads(data["manipulation_signals"])
                data["ai_signals_breakdown"] = json.loads(data["ai_signals_breakdown"])
                analyses.append(ThreatAnalysis(**data))
            return analyses
        except Exception as e:
            logger.error(f"Failed to get threat history: {e}")
            return []

    # Scam Patterns
    async def store_scam_pattern(self, pattern: ScamPattern) -> bool:
        """Store a detected scam pattern."""
        try:
            data = pattern.dict()
            if data["embedding"]:
                data["embedding"] = json.dumps(data["embedding"])
            data["keywords"] = json.dumps(data["keywords"])
            result = self.client.table("scam_patterns").insert(data).execute()
            return len(result.data) > 0
        except Exception as e:
            logger.error(f"Failed to store scam pattern: {e}")
            return False

    async def update_scam_pattern_frequency(self, pattern_id: str) -> bool:
        """Update the frequency count of a scam pattern."""
        try:
            result = self.client.table("scam_patterns").update({
                "frequency_count": self.client.table("scam_patterns").select("frequency_count").eq("id", pattern_id).execute().data[0]["frequency_count"] + 1,
                "last_seen": datetime.utcnow().isoformat()
            }).eq("id", pattern_id).execute()
            return len(result.data) > 0
        except Exception as e:
            logger.error(f"Failed to update scam pattern frequency: {e}")
            return False

    # User Trust Scores
    async def get_user_trust_score(self, user_id: str) -> Optional[UserTrustScore]:
        """Get user's current trust score."""
        try:
            result = self.client.table("user_trust_scores").select("*").eq("user_id", user_id).execute()
            if result.data:
                return UserTrustScore(**result.data[0])
            return None
        except Exception as e:
            logger.error(f"Failed to get user trust score: {e}")
            return None

    async def update_user_trust_score(self, user_id: str, new_score: float, analysis_result: ThreatAnalysis) -> bool:
        """Update user's trust score based on analysis result."""
        try:
            # Get current score
            current = await self.get_user_trust_score(user_id)
            if not current:
                # Create new trust score
                trust_score = UserTrustScore(
                    user_id=user_id,
                    overall_trust=new_score,
                    last_call_score=analysis_result.threat_score,
                    total_calls_analyzed=1
                )
                data = trust_score.dict()
                result = self.client.table("user_trust_scores").insert(data).execute()
                return len(result.data) > 0

            # Update existing score (simple moving average)
            alpha = 0.1  # Learning rate
            updated_trust = current.overall_trust * (1 - alpha) + (1 - analysis_result.threat_score / 100) * alpha

            update_data = {
                "overall_trust": updated_trust,
                "last_call_score": analysis_result.threat_score,
                "total_calls_analyzed": current.total_calls_analyzed + 1,
                "updated_at": datetime.utcnow().isoformat()
            }

            result = self.client.table("user_trust_scores").update(update_data).eq("user_id", user_id).execute()
            return len(result.data) > 0
        except Exception as e:
            logger.error(f"Failed to update user trust score: {e}")
            return False

    # Analytics
    async def get_threat_analytics(self, user_id: str, days: int = 30) -> ThreatAnalytics:
        """Get threat analytics for a user over the specified period."""
        try:
            since_date = datetime.utcnow() - timedelta(days=days)

            # Get all analyses for the period
            result = self.client.table("threat_analyses").select("*").eq("user_id", user_id).gte("created_at", since_date.isoformat()).execute()

            if not result.data:
                return ThreatAnalytics(
                    total_analyses=0,
                    threat_distribution={},
                    scam_type_distribution={},
                    manipulation_signal_frequency={},
                    average_threat_score=0.0,
                    peak_threat_hours=[],
                    top_scam_categories=[]
                )

            analyses = []
            for data in result.data:
                data["manipulation_signals"] = json.loads(data["manipulation_signals"])
                analyses.append(ThreatAnalysis(**data))

            # Calculate analytics
            total_analyses = len(analyses)
            threat_distribution = {}
            scam_type_distribution = {}
            manipulation_signal_frequency = {}
            threat_scores = []
            hour_counts = [0] * 24

            for analysis in analyses:
                # Threat distribution
                level = analysis.threat_level
                threat_distribution[level] = threat_distribution.get(level, 0) + 1

                # Scam type distribution
                if analysis.scam_type:
                    scam_type_distribution[analysis.scam_type] = scam_type_distribution.get(analysis.scam_type, 0) + 1

                # Manipulation signals
                for signal in analysis.manipulation_signals:
                    manipulation_signal_frequency[signal] = manipulation_signal_frequency.get(signal, 0) + 1

                # Threat scores
                threat_scores.append(analysis.threat_score)

                # Peak hours
                hour = analysis.created_at.hour
                hour_counts[hour] += 1

            average_threat_score = sum(threat_scores) / len(threat_scores) if threat_scores else 0.0
            peak_threat_hours = sorted(range(24), key=lambda h: hour_counts[h], reverse=True)[:5]
            top_scam_categories = sorted(scam_type_distribution.keys(), key=lambda k: scam_type_distribution[k], reverse=True)[:5]

            return ThreatAnalytics(
                total_analyses=total_analyses,
                threat_distribution=threat_distribution,
                scam_type_distribution=scam_type_distribution,
                manipulation_signal_frequency=manipulation_signal_frequency,
                average_threat_score=average_threat_score,
                peak_threat_hours=peak_threat_hours,
                top_scam_categories=top_scam_categories
            )
        except Exception as e:
            logger.error(f"Failed to get threat analytics: {e}")
            return ThreatAnalytics(
                total_analyses=0,
                threat_distribution={},
                scam_type_distribution={},
                manipulation_signal_frequency={},
                average_threat_score=0.0,
                peak_threat_hours=[],
                top_scam_categories=[]
            )

    async def get_realtime_dashboard_data(self, user_id: str) -> RealtimeDashboardData:
        """Get data for the realtime dashboard."""
        try:
            # This would be populated from active streams and recent data
            # For now, return mock data structure
            recent_threats = await self.get_user_threat_history(user_id, limit=10)

            return RealtimeDashboardData(
                active_streams=0,  # Would be populated from active connections
                current_threat_level="unknown",  # Would be from current analysis
                recent_threats=recent_threats,
                trust_score_trend=[],  # Would be calculated from historical data
                top_manipulation_signals=[]  # Would be from analytics
            )
        except Exception as e:
            logger.error(f"Failed to get dashboard data: {e}")
            return RealtimeDashboardData(
                active_streams=0,
                current_threat_level="unknown",
                recent_threats=[],
                trust_score_trend=[],
                top_manipulation_signals=[]
            )


# Global instance
db_service = DatabaseService()