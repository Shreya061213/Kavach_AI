import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { transcript } = await request.json();

    if (!transcript) {
      return NextResponse.json({ error: "No transcript provided" }, { status: 400 });
    }

    const apiKey = process.env.CEREBRAS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ 
        error: "CEREBRAS_API_KEY is not set in the environment variables." 
      }, { status: 500 });
    }

    const prompt = `You are a real-time cyber intelligence engine analyzing a live phone call transcript. 
Analyze the transcript for signs of vishing (voice phishing), deepfake scams, urgency, coercion, or authority impersonation.

Transcript so far:
"${transcript}"

Return ONLY a valid JSON object matching this exact schema (no markdown, no backticks):
{
  "threat_score": <number 0-100>,
  "threat_level": <string: "safe", "medium", "high", or "critical">,
  "manipulation_tactics": <array of strings, e.g. ["Urgency", "Financial Coercion"]>,
  "ai_analysis": <string: a short 1-2 sentence real-time analysis for the user>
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
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to connect to Cerebras AI" }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      const parsedData = JSON.parse(content);
      return NextResponse.json(parsedData);
    } catch (parseError) {
      return NextResponse.json({ error: "Invalid JSON response from AI" }, { status: 500 });
    }

  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
