"""
Risk Scoring Engine for ShieldSense
Weighted multi-signal scam detection.
"""
import json
import os
from typing import List, Tuple, Dict, Any

from app.services.nlp_pipeline import preprocess, highlight_keywords

# ── Dataset Loading ─────────────────────────────────────────────────
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

def _load(filename: str) -> dict:
    path = os.path.join(DATA_DIR, filename)
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

HIGH_RISK_DATA   = _load("high_risk.json")
MEDIUM_RISK_DATA = _load("medium_risk.json")
LOW_RISK_DATA    = _load("low_risk.json")

# ── Scam Type Classifier ─────────────────────────────────────────────
SCAM_TYPE_SIGNALS: Dict[str, List[str]] = {
    "Banking Scam":     ["bank", "account blocked", "kyc", "netbanking", "debit card", "credit card"],
    "UPI Scam":         ["upi", "gpay", "phonepe", "paytm", "upi pin", "send money"],
    "Lottery Scam":     ["won", "prize", "lucky winner", "selected", "reward", "lottery"],
    "Fake Police Scam": ["police", "officer", "arrest", "fir", "cybercrime cell", "legal action", "court"],
    "Loan Scam":        ["loan", "approved", "pre-approved", "quick loan", "interest rate"],
    "AI Voice Scam":    ["deepfake", "ai voice", "voice clone", "robocall"],
    "OTP Scam":         ["otp", "share otp", "send otp", "verify otp"],
    "Phishing":         ["click the link", "verify your account", "login here", "bit.ly"],
}

# ── Weighted Signal Detector ─────────────────────────────────────────
WEIGHTED_SIGNALS = [
    ("otp", 40,  "OTP theft attempt detected"),
    ("share otp", 40,  "OTP sharing requested"),
    ("send otp", 40,  "OTP sharing requested"),
    ("urgent", 20,  "Urgency tactic detected"),
    ("immediately", 20, "Urgency tactic detected"),
    ("right now", 20, "Urgency tactic detected"),
    ("account blocked", 35, "Account block threat detected"),
    ("account suspended", 35, "Account suspension threat detected"),
    ("account will be closed", 35, "Account closure threat detected"),
    ("click the link", 30, "Phishing link detected"),
    ("click here", 30, "Phishing link detected"),
    ("bit.ly", 30, "Shortened/suspicious URL detected"),
    ("pay now", 50, "Direct payment demand detected"),
    ("transfer money", 50, "Fund transfer demand detected"),
    ("send money", 50, "Fund transfer demand detected"),
    ("arrested", 45, "Arrest threat detected"),
    ("arrest", 45, "Arrest threat detected"),
    ("fir", 40,  "FIR/legal threat detected"),
    ("do not tell", 40, "Isolation tactic detected"),
    ("keep confidential", 40, "Isolation tactic detected"),
    ("rbi safe account", 45, "Fake RBI account scam detected"),
    ("safe account", 40, "Fake safe account scam detected"),
    ("guaranteed returns", 30, "Investment fraud signal detected"),
    ("double your money", 35, "Investment fraud signal detected"),
]

def _keyword_score(clean_text: str, dataset: dict) -> Tuple[int, List[str]]:
    """Score how many keywords from a dataset appear in the text."""
    all_kws = (
        dataset.get("keywords", [])
        + dataset.get("scam_phrases", [])
        + dataset.get("otp_phrases", [])
        + dataset.get("impersonation_phrases", [])
        + dataset.get("urgency_patterns", [])
        + dataset.get("banking_scam_phrases", [])
    )
    matched = [kw for kw in all_kws if kw.lower() in clean_text]
    score = len(matched) * 5  # 5 pts per matched keyword
    return min(score, 50), matched

def _weighted_score(clean_text: str) -> Tuple[int, List[str], List[str]]:
    """Run weighted signal detection."""
    total = 0
    reasons = []
    matched = []
    seen_reasons = set()

    for phrase, weight, reason in WEIGHTED_SIGNALS:
        if phrase.lower() in clean_text:
            total += weight
            matched.append(phrase)
            if reason not in seen_reasons:
                reasons.append(reason)
                seen_reasons.add(reason)

    return min(total, 100), matched, reasons

def _detect_scam_types(clean_text: str) -> List[str]:
    types = []
    for scam_type, signals in SCAM_TYPE_SIGNALS.items():
        if any(sig in clean_text for sig in signals):
            types.append(scam_type)
    return types

def _classify(score: int) -> str:
    if score >= 71:
        return "HIGH"
    elif score >= 31:
        return "MEDIUM"
    return "LOW"

def analyze(raw_transcript: str, semantic_matches: List[dict] = None) -> Dict[str, Any]:
    """
    Full risk analysis pipeline.
    Returns structured RiskResult.
    """
    nlp = preprocess(raw_transcript)
    clean = nlp["clean_text"]

    # Keyword scores
    high_score, high_kws  = _keyword_score(clean, HIGH_RISK_DATA)
    med_score,  med_kws   = _keyword_score(clean, MEDIUM_RISK_DATA)
    low_score,  low_kws   = _keyword_score(clean, LOW_RISK_DATA)

    # Weighted signal score
    weighted, weighted_kws, reasons = _weighted_score(clean)

    # Semantic boost
    semantic_boost = 0
    if semantic_matches:
        for sm in semantic_matches:
            if sm.get("similarity", 0) > 0.85:
                semantic_boost += 10
            elif sm.get("similarity", 0) > 0.75:
                semantic_boost += 5
        reasons_from_sem = [f"Semantic match: '{sm['phrase']}'" for sm in semantic_matches[:3]]
        reasons.extend(reasons_from_sem)

    # Combine scores with priority weighting
    total_score = int(min(
        (weighted * 0.6)
        + (high_score * 0.25)
        + (med_score * 0.10)
        + (semantic_boost * 0.05),
        100
    ))

    all_matched = list(set(high_kws + weighted_kws + med_kws))
    scam_types  = _detect_scam_types(clean)
    risk_level  = _classify(total_score)

    # Keyword highlights for frontend
    highlights  = highlight_keywords(raw_transcript, all_matched)

    # Confidence: how strongly the signals correlate
    confidence = min(total_score + 5, 100) if risk_level != "LOW" else max(0, 100 - total_score * 2)

    return {
        "transcript": raw_transcript,
        "clean_text": clean,
        "matched_keywords": all_matched,
        "keyword_highlights": highlights,
        "risk_score": total_score,
        "risk_level": risk_level,
        "confidence": confidence,
        "scam_types": scam_types if scam_types else ["Unknown"],
        "reasons": reasons if reasons else ["No significant threats detected"],
        "breakdown": {
            "weighted_signal_score": weighted,
            "high_risk_keyword_score": high_score,
            "medium_risk_keyword_score": med_score,
            "low_risk_keyword_score": low_score,
            "semantic_boost": semantic_boost,
        }
    }
