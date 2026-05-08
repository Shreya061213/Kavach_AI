"""
Semantic Similarity Service using Sentence Transformers.
Matches transcript semantically against scam phrase datasets.
"""
import json
import os
from typing import List, Dict
import numpy as np

# Lazy load to avoid startup cost
_model = None

def _get_model():
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception as e:
            print(f"[SemanticService] Warning: Could not load model: {e}")
            _model = None
    return _model

# ── Load all scam phrases ─────────────────────────────────────────────────────
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

def _load_phrases() -> List[str]:
    phrases = []
    for fname in ["high_risk.json", "medium_risk.json"]:
        with open(os.path.join(DATA_DIR, fname), "r") as f:
            data = json.load(f)
        phrases.extend(data.get("scam_phrases", []))
        phrases.extend(data.get("impersonation_phrases", []))
        phrases.extend(data.get("otp_phrases", []))
    return list(set(phrases))

SCAM_PHRASES = _load_phrases()

def _cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))

def find_semantic_matches(transcript: str, threshold: float = 0.72) -> List[Dict]:
    """
    Embeds transcript sentences and each scam phrase, then returns
    all phrases with cosine similarity above the threshold.
    """
    model = _get_model()
    if model is None:
        return []  # Graceful fallback if model fails to load

    try:
        # Split transcript into sentences for more granular matching
        sentences = [s.strip() for s in transcript.replace(".", ". ").split(".") if s.strip()]
        if not sentences:
            sentences = [transcript]

        all_matches = []
        for sentence in sentences:
            sent_emb = model.encode(sentence, normalize_embeddings=True)
            phrase_embs = model.encode(SCAM_PHRASES, normalize_embeddings=True)

            for phrase, emb in zip(SCAM_PHRASES, phrase_embs):
                sim = _cosine_similarity(sent_emb, emb)
                if sim >= threshold:
                    all_matches.append({
                        "phrase": phrase,
                        "matched_sentence": sentence,
                        "similarity": round(sim, 3)
                    })

        # Deduplicate by phrase, keep highest similarity
        seen = {}
        for m in all_matches:
            if m["phrase"] not in seen or m["similarity"] > seen[m["phrase"]]["similarity"]:
                seen[m["phrase"]] = m

        return sorted(seen.values(), key=lambda x: x["similarity"], reverse=True)[:10]

    except Exception as e:
        print(f"[SemanticService] Error: {e}")
        return []
