// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ShieldSense — Mock Threat Data (Frontend)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type ThreatLevel = "critical" | "high" | "medium" | "low" | "safe";
export type ThreatType =
  | "vishing"
  | "smishing"
  | "fake_echallan"
  | "phishing_banking"
  | "deepfake_voice"
  | "otp_fraud"
  | "lottery_scam"
  | "caller_spoofing";

export interface SMSThreat {
  id: string;
  sender: string;
  message: string;
  threat_type: ThreatType;
  threat_score: number;
  threat_level: ThreatLevel;
  manipulation_tactics: string[];
  ai_analysis: string;
  timestamp: string;
  status: "blocked" | "flagged" | "safe";
}

export interface CallThreat {
  id: string;
  caller: string;
  caller_display: string;
  duration: number;
  threat_type: ThreatType;
  threat_score: number;
  threat_level: ThreatLevel;
  is_deepfake: boolean;
  voice_clone_probability: number;
  manipulation_tactics: string[];
  timestamp: string;
  status: "blocked" | "flagged";
}

export interface DemoSegment {
  time_offset: number;
  transcript: string;
  threat_score: number;
  tactic: string | null;
  waveform_intensity: number;
  alert: string | null;
  coaching: string | null;
}

export interface ShieldStatus {
  name: string;
  status: "active" | "inactive" | "scanning";
  accuracy: number;
  icon: string;
}

// ── SMS THREATS ──────────────────────────────────────────

export const SMS_THREATS: SMSThreat[] = [
  {
    id: "sms_001",
    sender: "+91-98765-43210",
    message:
      "ALERT: Your vehicle DL-3CAU-7821 has a pending e-challan of ₹2,500. Pay immediately to avoid license suspension. Click: http://echallan-pay.xyz/verify",
    threat_type: "fake_echallan",
    threat_score: 94,
    threat_level: "critical",
    manipulation_tactics: ["Urgency", "Authority Impersonation", "Fear of Loss"],
    ai_analysis:
      "Fake e-challan scam. 'echallan-pay.xyz' is NOT a government domain. Real challans use parivahan.gov.in. Artificial urgency designed to bypass rational thinking.",
    timestamp: "2026-05-07T14:23:00Z",
    status: "blocked",
  },
  {
    id: "sms_002",
    sender: "VM-SBIBNK",
    message:
      "Dear Customer, your SBI account XXXX4521 will be blocked today! Update KYC immediately: http://sbi-kyc-update.com/verify or call 1800-XXX-XXXX.",
    threat_type: "phishing_banking",
    threat_score: 97,
    threat_level: "critical",
    manipulation_tactics: ["Urgency", "Authority Impersonation", "Fear of Loss", "Social Proof"],
    ai_analysis:
      "Banking phishing. SBI never sends KYC links via SMS. 'sbi-kyc-update.com' is fraudulent. Official SBI domain: onlinesbi.sbi. Sender ID spoofed.",
    timestamp: "2026-05-07T13:45:00Z",
    status: "blocked",
  },
  {
    id: "sms_003",
    sender: "+91-87654-32109",
    message:
      "Congratulations! You've won ₹50,00,000 in Amazon Lucky Draw 2026. Claim now by sharing your Aadhaar & bank details: http://amazon-prize.win/claim",
    threat_type: "lottery_scam",
    threat_score: 99,
    threat_level: "critical",
    manipulation_tactics: ["Greed Exploitation", "Social Proof", "Urgency", "Authority Impersonation"],
    ai_analysis:
      "Classic lottery scam. Amazon does not conduct prize draws via SMS. Requesting Aadhaar + bank details is identity theft. URL is a phishing domain.",
    timestamp: "2026-05-07T12:10:00Z",
    status: "blocked",
  },
  {
    id: "sms_004",
    sender: "+91-99887-76655",
    message:
      "Your Flipkart order #FK89234 worth ₹12,999 is confirmed. If not ordered by you, call immediately: 0124-XXXXXXX to cancel and claim refund.",
    threat_type: "smishing",
    threat_score: 88,
    threat_level: "high",
    manipulation_tactics: ["Urgency", "Fear of Loss", "Confusion Exploitation"],
    ai_analysis:
      "Fake order confirmation. Designed to panic victim into calling a premium number controlled by scammers. Flipkart uses official sender IDs, not personal numbers.",
    timestamp: "2026-05-07T11:30:00Z",
    status: "flagged",
  },
  {
    id: "sms_005",
    sender: "JD-OFFERS",
    message:
      "Dear user, your mobile number selected for ₹5,000 Paytm cashback. Share OTP sent to your number to claim. Limited time offer ends tonight!",
    threat_type: "otp_fraud",
    threat_score: 96,
    threat_level: "critical",
    manipulation_tactics: ["Greed Exploitation", "Urgency", "Social Engineering"],
    ai_analysis:
      "OTP fraud attempt. NEVER share OTP with anyone. Paytm does not distribute cashback via OTP verification. This gains unauthorized account access.",
    timestamp: "2026-05-07T10:55:00Z",
    status: "blocked",
  },
];

// ── CALL THREATS ─────────────────────────────────────────

export const CALL_THREATS: CallThreat[] = [
  {
    id: "call_001",
    caller: "+91-11-2345-6789",
    caller_display: "Mumbai Cyber Crime",
    duration: 245,
    threat_type: "vishing",
    threat_score: 92,
    threat_level: "critical",
    is_deepfake: false,
    voice_clone_probability: 0.12,
    manipulation_tactics: ["Authority Impersonation", "Fear Inducement", "Isolation"],
    timestamp: "2026-05-07T15:30:00Z",
    status: "blocked",
  },
  {
    id: "call_002",
    caller: "+91-22-9876-5432",
    caller_display: "TRAI Official",
    duration: 180,
    threat_type: "deepfake_voice",
    threat_score: 95,
    threat_level: "critical",
    is_deepfake: true,
    voice_clone_probability: 0.87,
    manipulation_tactics: ["Authority Impersonation", "Fear Inducement", "Urgency", "Technical Jargon"],
    timestamp: "2026-05-07T14:15:00Z",
    status: "blocked",
  },
  {
    id: "call_003",
    caller: "+91-80-4567-8901",
    caller_display: "RBI KYC Department",
    duration: 312,
    threat_type: "caller_spoofing",
    threat_score: 89,
    threat_level: "high",
    is_deepfake: false,
    voice_clone_probability: 0.31,
    manipulation_tactics: ["Authority Impersonation", "Urgency", "Financial Exploitation"],
    timestamp: "2026-05-07T10:05:00Z",
    status: "blocked",
  },
];

// ── DASHBOARD STATS ──────────────────────────────────────

export const DASHBOARD_STATS = {
  threats_blocked_today: 23,
  threats_blocked_week: 147,
  threats_blocked_total: 2847,
  protection_score: 96,
  ai_status: "active",
  timeline: [
    { date: "Mon", blocked: 18 },
    { date: "Tue", blocked: 24 },
    { date: "Wed", blocked: 15 },
    { date: "Thu", blocked: 31 },
    { date: "Fri", blocked: 22 },
    { date: "Sat", blocked: 27 },
    { date: "Sun", blocked: 23 },
  ],
};

export const SHIELD_STATUSES: ShieldStatus[] = [
  { name: "SMS Shield", status: "active", accuracy: 98.7, icon: "💬" },
  { name: "Call Shield", status: "active", accuracy: 96.2, icon: "📞" },
  { name: "Deepfake Detector", status: "active", accuracy: 94.8, icon: "🤖" },
  { name: "URL Scanner", status: "active", accuracy: 99.1, icon: "🔗" },
  { name: "OTP Guard", status: "active", accuracy: 97.5, icon: "🔐" },
];

// ── LIVE DEMO SCENARIO ───────────────────────────────────

export const DEMO_SEGMENTS: DemoSegment[] = [
  {
    time_offset: 0,
    transcript: "Hello, this is Inspector Verma from Delhi Cyber Crime Cell.",
    threat_score: 28,
    tactic: null,
    waveform_intensity: 0.35,
    alert: null,
    coaching: null,
  },
  {
    time_offset: 4000,
    transcript: "We have detected illegal transactions linked to your Aadhaar number.",
    threat_score: 52,
    tactic: "Authority Impersonation",
    waveform_intensity: 0.55,
    alert: "⚠️ Authority Impersonation Detected",
    coaching: "Real police never contact you via cold calls about transactions.",
  },
  {
    time_offset: 4000,
    transcript: "An FIR has been filed under your name. You face arrest within 2 hours.",
    threat_score: 74,
    tactic: "Fear Inducement",
    waveform_intensity: 0.72,
    alert: "🔴 Fear-Based Manipulation Detected",
    coaching: "This is a classic intimidation tactic. Legal processes take days, not hours.",
  },
  {
    time_offset: 4000,
    transcript: "Transfer ₹2,50,000 to this RBI Safe Account immediately to avoid arrest.",
    threat_score: 89,
    tactic: "Financial Exploitation",
    waveform_intensity: 0.88,
    alert: "🚨 Financial Exploitation Attempt!",
    coaching: "RBI does NOT have 'safe accounts'. This phrase is the #1 scam signal.",
  },
  {
    time_offset: 4000,
    transcript: "Do NOT tell your family. This is a confidential government operation.",
    threat_score: 95,
    tactic: "Isolation",
    waveform_intensity: 0.94,
    alert: "🔴 Isolation Tactic — Cutting Off Support Network",
    coaching: "Isolating you from family prevents outside verification. Hang up NOW.",
  },
  {
    time_offset: 3500,
    transcript: "You have 30 minutes. Send the money or face immediate arrest!",
    threat_score: 99,
    tactic: "Urgency Pressure",
    waveform_intensity: 1.0,
    alert: "🚨 CRITICAL THREAT — Maximum Danger Level",
    coaching: "CONFIRMED SCAM. ShieldSense has blocked this call and reported the number.",
  },
];

// ── MANIPULATION TACTICS INFO ─────────────────────────────

export const TACTIC_INFO: Record<string, { color: string; description: string }> = {
  "Authority Impersonation": {
    color: "#ff6d00",
    description: "Pretending to be police, RBI, TRAI, or government officials",
  },
  "Fear Inducement": {
    color: "#ff1744",
    description: "Creating panic about arrest, account blocking, or legal action",
  },
  "Urgency": {
    color: "#ffd600",
    description: "Artificial time pressure to prevent rational decision-making",
  },
  "Financial Exploitation": {
    color: "#ff1744",
    description: "Demanding money transfer to fake 'safe accounts'",
  },
  "Isolation": {
    color: "#7c3aed",
    description: "Telling you to hide the call from family or friends",
  },
  "Social Engineering": {
    color: "#ff6d00",
    description: "Manipulating you through trust and psychological tricks",
  },
  "Greed Exploitation": {
    color: "#ffd600",
    description: "Luring with fake prizes, rewards, or cashbacks",
  },
  "Urgency Pressure": {
    color: "#ff1744",
    description: "Countdown threats to force immediate irrational action",
  },
};
