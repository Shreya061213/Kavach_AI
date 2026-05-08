import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const apiKey = process.env.CEREBRAS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json({ 
        error: "CEREBRAS_API_KEY is not set in the environment variables." 
      }, { status: 500 });
    }

    const prompt = `You are an expert AI cybersecurity system designed to analyze SMS messages and emails for scams, phishing, and coercion in the Indian context.
Analyze the following message and return a pure JSON object (NO markdown formatting, NO backticks) with the following exact keys:
{
  "threat_score": <number 0-100>,
  "threat_type": <string: "phishing", "suspicious", or "safe">,
  "manipulation_tactics": <array of strings, e.g. ["Urgency", "Authority Impersonation", "Fear of Loss", "Greed Exploitation", "Social Engineering", "None Detected"]>,
  "ai_analysis": <string: a 2-3 sentence concise explanation of why this is a threat or safe>
}

Message to analyze:
"${text}"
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
      const errText = await response.text();
      console.error("Cerebras API Error:", errText);
      return NextResponse.json({ error: "Failed to connect to Cerebras AI" }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      const parsedData = JSON.parse(content);
      // Add the is_safe boolean flag for frontend convenience
      parsedData.is_safe = parsedData.threat_score < 40;
      return NextResponse.json(parsedData);
    } catch (parseError) {
      console.error("Failed to parse Cerebras JSON:", content);
      return NextResponse.json({ error: "Invalid JSON response from AI" }, { status: 500 });
    }

  } catch (error) {
    console.error("SMS Analysis Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
