import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.CEREBRAS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ 
      status: "❌ ERROR", 
      message: "CEREBRAS_API_KEY is NOT set in .env.local" 
    });
  }
  
  // Test a real call
  try {
    const response = await fetch("https://api.cerebras.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama3.1-8b",
        messages: [{ role: "user", content: "Reply with the word: CONNECTED" }],
        max_tokens: 10,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ status: "❌ API ERROR", error: err, key_prefix: apiKey.substring(0, 10) + "..." });
    }

    const data = await response.json();
    return NextResponse.json({ 
      status: "✅ WORKING", 
      model: "llama3.1-8b",
      key_prefix: apiKey.substring(0, 10) + "...",
      response: data.choices[0].message.content 
    });
  } catch (e: any) {
    return NextResponse.json({ status: "❌ NETWORK ERROR", error: e.message });
  }
}
