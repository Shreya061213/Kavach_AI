import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { description, type } = await request.json();

    const apiKey = process.env.CEREBRAS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "CEREBRAS_API_KEY not set" }, { status: 500 });
    }

    const prompt = `You are a cybercrime analyst for India's national scam prevention platform.
A user has reported a "${type}" with this description:
"${description}"

Analyze it and return ONLY a valid JSON object (no markdown, no backticks):
{
  "severity": <string: "critical", "high", "medium", or "low">,
  "confirmed_type": <string: a precise 2-3 word scam category, e.g. "Bank KYC Phishing", "Digital Arrest Vishing", "Deepfake Voice Scam">,
  "key_indicators": <array of 2-3 strings: specific red flags found in the description>,
  "advisory": <string: 1-2 sentences of actionable advice for the victim>,
  "report_to": <string: the best authority to report this to, e.g. "Cyber Crime Portal (cybercrime.gov.in)", "Telecom Regulatory Authority (TRAI)", "1930 Helpline">
}
`;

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
      return NextResponse.json({ error: "Cerebras API failed" }, { status: 500 });
    }

    const data = await response.json();
    return NextResponse.json(JSON.parse(data.choices[0].message.content));
  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
