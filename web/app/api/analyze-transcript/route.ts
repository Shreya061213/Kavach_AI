import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text?.trim()) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const apiKey = process.env.CEREBRAS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "CEREBRAS_API_KEY not set" }, { status: 500 });
    }

    const prompt = `You are ShieldSense AI — an expert Indian cybersecurity scam detection engine.

Analyze this message/transcript for scam indicators:
"${text}"

Return ONLY a valid JSON object (no markdown, no explanation outside JSON):
{
  "transcript": "${text.replace(/"/g, "'")}",
  "matched_keywords": ["array of specific suspicious words/phrases found in the text"],
  "keyword_highlights": [],
  "risk_score": <integer 0-100>,
  "risk_level": "<LOW | MEDIUM | HIGH>",
  "confidence": <integer 0-100>,
  "scam_types": ["array of scam types: Banking Scam, UPI Scam, Lottery Scam, Fake Police Scam, Loan Scam, AI Voice Scam, OTP Scam, Phishing"],
  "reasons": ["array of 2-4 specific reasons explaining the risk classification"],
  "breakdown": {
    "weighted_signal_score": <integer>,
    "keyword_match_score": <integer>,
    "semantic_score": <integer>
  }
}

Scoring guide:
- OTP request or sharing → +40 points (HIGH)
- Urgency / time pressure → +20 points
- Account blocked / suspended → +35 points
- Click link / verify → +30 points
- Payment / money transfer demand → +50 points (HIGH)
- Arrest threat / FIR / police → +45 points (HIGH)
- Authority impersonation (RBI, SBI, police, TRAI) → +35 points
- Isolation tactic (don't tell family) → +40 points
- 0-30 = LOW, 31-70 = MEDIUM, 71-100 = HIGH`;

    const response = await fetch("https://api.cerebras.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama3.1-8b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Cerebras error:", err);
      return NextResponse.json({ error: "Cerebras API failed: " + err }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
      const parsed = JSON.parse(content);
      // Ensure transcript is always the original text
      parsed.transcript = text;
      parsed.keyword_highlights = [];
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json({ error: "Invalid AI response format" }, { status: 500 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
  }
}
