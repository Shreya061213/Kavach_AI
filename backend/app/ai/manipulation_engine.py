class ManipulationEngine:
    """
    NLP-based psychological manipulation engine.
    Analyzes streaming transcripts to detect patterns of fear, urgency, and authority impersonation.
    """
    def __init__(self):
        # In production, this loads a DistilBERT or SentenceTransformer model
        self.authority_keywords = ["police", "arrest", "warrant", "cyber crime", "customs", "fedex"]
        self.urgency_keywords = ["immediately", "right now", "do not disconnect", "urgent"]
        
    def analyze_intent(self, text: str) -> dict:
        text_lower = text.lower()
        
        authority_score = sum(1 for k in self.authority_keywords if k in text_lower) * 20
        urgency_score = sum(1 for k in self.urgency_keywords if k in text_lower) * 25
        
        coercion_level = min(100, authority_score + urgency_score)
        
        return {
            "coercion_score": coercion_level,
            "tactics_detected": {
                "authority": authority_score > 0,
                "urgency": urgency_score > 0
            }
        }

manipulation_engine = ManipulationEngine()
