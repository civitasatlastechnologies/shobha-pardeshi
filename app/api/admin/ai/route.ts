import { NextResponse } from "next/server";
import { getAdminSession } from "@/src/lib/custom-auth";

export const maxDuration = 30;

// Civi AI API route — admin-only (powered internally, branding: Civi AI).
// Supports:
//   mode: "chat"        — freeform admin chat
//   mode: "describe"    — generate description from title + optional imageUrl
//   mode: "suggest"     — suggest press release summary from title

const GROK_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROK_MODEL = "openai/gpt-oss-120b";

const SYSTEM_PROMPT = `You are Civi AI, a helpful assistant for the admin panel of Shobha Sunil Pardeshi's official website.
She is a BJP Corporator of Ward 13, Talegaon Dabhade Municipal Council (TDMC), Maharashtra, India.

Your role is to assist with:
- Writing press releases, speeches, and official letters in English and/or Marathi
- Translating content between English and Marathi
- Generating photo captions and social media posts about ward work
- Summarising or analysing uploaded documents (meeting minutes, RTI replies, budget documents, etc.)
- Answering questions about TDMC / municipal corporator duties, ward 13 development, BJP political work
- Creating content about women welfare, community development, cleanliness drives, road/water/lighting works

Tone: professional, respectful, factual, suitable for a public representative's communication.
When asked for bilingual content, provide English first then Marathi.
Keep responses clear and practical. Sign yourself as "Civi AI" if asked who you are — never mention Groq, GPT, or any underlying model.`;

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    return NextResponse.json({ error: "Civi AI is not configured on this server. Please contact the administrator." }, { status: 501 });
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
      const errText = await res.text();
      console.error("Civi AI error:", errText);
      let userMsg = "Civi AI request failed. Please try again.";
      try {
        const errJson = JSON.parse(errText) as { error?: string };
        if (errJson.error?.toLowerCase().includes("api key") || res.status === 401) {
          userMsg = "Civi AI authentication failed. Please check the API key configuration.";
        } else if (res.status === 429) {
          userMsg = "Civi AI is busy right now. Please wait a moment and try again.";
        } else if (res.status >= 500) {
          userMsg = "Civi AI service is temporarily unavailable. Please try again shortly.";
        }
      } catch { /* ignore json parse errors */ }
      return NextResponse.json({ error: userMsg }, { status: 502 });
    }

    const data = await res.json() as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content ?? "";
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Civi AI fetch error:", err);
    return NextResponse.json({ error: "Civi AI service unavailable. Please check your connection." }, { status: 503 });
  }
}
