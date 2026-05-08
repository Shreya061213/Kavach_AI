import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
    }

    const apiKey = process.env.CEREBRAS_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ 
        error: "CEREBRAS_API_KEY is not set in the environment variables." 
      }, { status: 500 });
    }

    const systemPrompt = {
      role: "system",
      content: "You are ShieldSense AI Coach, an expert cybersecurity assistant. You help users identify scams, deepfakes, and fraud. Keep your answers concise, practical, and action-oriented. Do not use markdown backticks around your entire response. Speak directly to the user."
    };

    const response = await fetch("https://api.cerebras.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama3.1-8b",
        messages: [systemPrompt, ...messages],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Cerebras API Error:", errText);
      return NextResponse.json({ error: "Failed to connect to Cerebras AI" }, { status: 500 });
    }

    const data = await response.json();
    return NextResponse.json({ reply: data.choices[0].message.content });

  } catch (error) {
    console.error("Chat Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
