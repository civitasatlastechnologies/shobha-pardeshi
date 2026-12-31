import { NextResponse } from "next/server";
import { getAdminSession } from "@/src/lib/custom-auth";

export const maxDuration = 30;

// Grok AI API route — admin-only. Supports:
//   mode: "chat"        — freeform admin chat
//   mode: "describe"    — generate description from title + optional imageUrl
//   mode: "suggest"     — suggest press release summary from title

const GROK_API_URL = "https://api.x.ai/v1/chat/completions";
const GROK_MODEL = "grok-3-mini";

const SYSTEM_PROMPT = `You are a helpful AI assistant for the admin panel of Shobha Sunil Pardeshi's official website. 
She is a BJP Corporator of Ward 13, Talegaon Dabhade, Maharashtra, India. 
Help with:
- Writing press release descriptions, summaries, and content in both English and Marathi
- Describing images for captions
- Answering questions about managing the website
- Generating professional political content in a respectful, factual tone
Keep responses concise and practical. When asked for bilingual content, provide English first, then Marathi.`;

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GROK_API_KEY not configured" }, { status: 501 });
  }

  let body: { mode?: string; message?: string; title?: string; imageUrl?: string; messages?: { role: string; content: string }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { mode = "chat", message, title, imageUrl, messages = [] } = body;

  let userContent = "";

  if (mode === "chat") {
    userContent = message ?? "";
  } else if (mode === "describe") {
    userContent = `Generate a short, professional description (2-3 sentences) for a press release or gallery item.
Title: "${title ?? ""}"
${imageUrl ? `Image URL: ${imageUrl}` : "No image provided."}
Provide: 1) English description, 2) Marathi translation.`;
  } else if (mode === "suggest") {
    userContent = `Write a professional press release summary (1-2 sentences) for:
Title: "${title ?? ""}"
Provide: 1) English summary, 2) Marathi summary.`;
  } else if (mode === "caption") {
    userContent = `Write a short image caption (under 15 words) for a political representative's website.
Context: "${title ?? ""}"
Provide: 1) English caption, 2) Marathi caption.`;
  }

  if (!userContent.trim()) {
    return NextResponse.json({ error: "No content provided" }, { status: 400 });
  }

  // Build messages array — for chat mode, include history
  const chatMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages.slice(-10), // keep last 10 messages for context
    { role: "user", content: userContent },
  ];

  try {
    const res = await fetch(GROK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROK_MODEL,
        messages: chatMessages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Grok API error:", err);
      return NextResponse.json({ error: "AI request failed" }, { status: 502 });
    }

    const data = await res.json() as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Grok fetch error:", err);
    return NextResponse.json({ error: "AI service unavailable" }, { status: 503 });
  }
}
