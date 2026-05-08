import { NextResponse } from "next/server";

// ── In-memory threat database (persists for server lifetime) ──────────
export interface ThreatRecord {
  id: string;
  phone: string;
  scam_type: string;
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  risk_score: number;
  confidence: number;
  transcript: string;
  reasons: string[];
  matched_keywords: string[];
  times_detected: number;
  first_seen: string;
  last_seen: string;
  ai_classification: string;
  voiceprint_hash: string;
}

// Seed with realistic pre-existing threat data
const threatDB: Map<string, ThreatRecord> = new Map([
  ["+91-98765-43210", {
    id: "thr_001", phone: "+91-98765-43210",
    scam_type: "Banking Scam", risk_level: "HIGH", risk_score: 94, confidence: 97,
    transcript: "Your SBI account will be blocked. Share OTP immediately to avoid suspension.",
    reasons: ["OTP theft attempt", "Account block threat", "Urgency tactic"],
    matched_keywords: ["otp", "blocked", "immediately", "share"],
    times_detected: 14, first_seen: "2026-05-01T08:23:00Z", last_seen: "2026-05-08T04:11:00Z",
    ai_classification: "AI_CONFIRMED_SCAM", voiceprint_hash: "vp_a1b2c3d4"
  }],
  ["+91-77889-99000", {
    id: "thr_002", phone: "+91-77889-99000",
    scam_type: "Fake Police Scam", risk_level: "HIGH", risk_score: 91, confidence: 95,
    transcript: "I am Inspector Verma from CBI. An FIR has been filed under your Aadhaar.",
    reasons: ["Authority impersonation", "Arrest threat", "Fear manipulation"],
    matched_keywords: ["inspector", "fir", "aadhaar", "arrest"],
    times_detected: 7, first_seen: "2026-05-03T11:00:00Z", last_seen: "2026-05-07T16:45:00Z",
    ai_classification: "AI_CONFIRMED_SCAM", voiceprint_hash: "vp_e5f6g7h8"
  }],
  ["+91-88990-11223", {
    id: "thr_003", phone: "+91-88990-11223",
    scam_type: "UPI Scam", risk_level: "HIGH", risk_score: 88, confidence: 92,
    transcript: "Send UPI pin to process your refund of 8000 rupees immediately.",
    reasons: ["Fund transfer demand", "Urgency pressure", "Financial manipulation"],
    matched_keywords: ["upi pin", "refund", "immediately", "send"],
    times_detected: 9, first_seen: "2026-05-02T14:20:00Z", last_seen: "2026-05-08T01:30:00Z",
    ai_classification: "AI_CONFIRMED_SCAM", voiceprint_hash: "vp_i9j0k1l2"
  }]
]);

export function getThreatDB() { return threatDB; }

export async function GET(request: Request) {
  const url = new URL(request.url);
  const phone = url.searchParams.get("number");

  if (phone) {
    const record = threatDB.get(phone);
    return NextResponse.json({ found: !!record, record: record ?? null });
  }

  return NextResponse.json({
    threats: Array.from(threatDB.values()).sort(
      (a, b) => new Date(b.last_seen).getTime() - new Date(a.last_seen).getTime()
    ),
    total: threatDB.size,
    high_risk_count: Array.from(threatDB.values()).filter(r => r.risk_level === "HIGH").length,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { phone, transcript, risk_score, risk_level, scam_type, confidence, reasons, matched_keywords } = body;

  if (!phone) return NextResponse.json({ error: "phone required" }, { status: 400 });

  const existing = threatDB.get(phone);
  const now = new Date().toISOString();

  if (existing) {
    existing.times_detected += 1;
    existing.last_seen = now;
    if (risk_score > existing.risk_score) {
      existing.risk_score = risk_score;
      existing.confidence = confidence;
      existing.transcript = transcript;
      existing.scam_type = scam_type;
    }
    threatDB.set(phone, existing);
    return NextResponse.json({ action: "updated", record: existing });
  }

  const record: ThreatRecord = {
    id: `thr_${Date.now()}`,
    phone, scam_type: scam_type ?? "Unknown",
    risk_level: risk_level ?? "HIGH",
    risk_score: risk_score ?? 0,
    confidence: confidence ?? 0,
    transcript: transcript ?? "",
    reasons: reasons ?? [],
    matched_keywords: matched_keywords ?? [],
    times_detected: 1,
    first_seen: now,
    last_seen: now,
    ai_classification: risk_score >= 71 ? "AI_CONFIRMED_SCAM" : risk_score >= 31 ? "AI_SUSPICIOUS" : "AI_SAFE",
    voiceprint_hash: `vp_${Math.random().toString(36).substring(2, 10)}`
  };

  threatDB.set(phone, record);
  return NextResponse.json({ action: "created", record });
}
