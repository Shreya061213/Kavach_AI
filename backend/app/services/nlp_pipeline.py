"""
NLP Preprocessing Pipeline for ShieldSense Risk Engine
"""
import re
import string
from typing import List, Tuple


FILLER_WORDS = {
    "um", "uh", "er", "ah", "like", "you know", "i mean", "basically",
    "actually", "literally", "so", "right", "okay", "hmm", "yeah", "ok"
}

def normalize(text: str) -> str:
    """Lowercase and strip extra whitespace."""
    return text.lower().strip()

def remove_punctuation(text: str) -> str:
    """Remove all punctuation marks."""
    return text.translate(str.maketrans("", "", string.punctuation))

def remove_fillers(tokens: List[str]) -> List[str]:
    """Remove filler words from token list."""
    return [t for t in tokens if t not in FILLER_WORDS]

def tokenize(text: str) -> List[str]:
    """Split text into tokens."""
    return text.split()

def preprocess(raw_text: str) -> dict:
    """
    Full NLP pipeline:
    1. Normalize (lowercase)
    2. Remove punctuation
    3. Tokenize
    4. Remove fillers
    Returns cleaned text + tokens.
    """
    normalized = normalize(raw_text)
    no_punct = remove_punctuation(normalized)
    tokens = tokenize(no_punct)
    clean_tokens = remove_fillers(tokens)
    clean_text = " ".join(clean_tokens)

    return {
        "original": raw_text,
        "clean_text": clean_text,
        "tokens": clean_tokens,
        "token_count": len(clean_tokens),
    }

def highlight_keywords(original: str, matched_keywords: List[str]) -> List[dict]:
    """
    Returns a list of spans indicating which parts of the original transcript
    are flagged keywords. Used for frontend keyword highlighting.
    """
    spans = []
    lower = original.lower()

    for kw in matched_keywords:
        start = 0
        kw_lower = kw.lower()
        while True:
            idx = lower.find(kw_lower, start)
            if idx == -1:
                break
            spans.append({
                "keyword": kw,
                "start": idx,
                "end": idx + len(kw),
                "text": original[idx: idx + len(kw)]
            })
            start = idx + 1

    return sorted(spans, key=lambda x: x["start"])
