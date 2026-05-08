class ExplainableAI:
    """
    Translates raw AI threat vectors into human-readable, actionable intelligence.
    Generates the 'Threat Storyline' for the cinematic dashboard.
    """
    def generate_storyline(self, fusion_result: dict) -> list:
        storyline = []
        if fusion_result["threat_score"] > 80:
            storyline.append({
                "severity": "CRITICAL",
                "message": "Immediate disconnection recommended. High probability of Digital Arrest Scam.",
                "action": "Block Caller"
            })
            
        for reason in fusion_result.get("reasons", []):
            storyline.append({
                "severity": "WARNING",
                "message": reason,
                "action": "Verify Identity"
            })
            
        return storyline

explainability_engine = ExplainableAI()
