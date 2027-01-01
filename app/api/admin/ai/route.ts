import { NextResponse } from "next/server";
import { getAdminSession } from "@/src/lib/custom-auth";

export const maxDuration = 30;

// Civi AI API route — admin-only (powered by Groq, branding: Civi AI).
// Supports:
//   mode: "chat"        — freeform admin chat
//   mode: "describe"    — generate description from title + optional imageUrl
//   mode: "suggest"     — suggest press release summary from title
//   mode: "caption"     — short bilingual caption

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";
// gpt-oss-120b is a reasoning model: its hidden "reasoning" tokens count
// against the completion budget, so a small cap can yield an EMPTY content
// with finish_reason "length". Keep the budget generous and reasoning cheap.
const MAX_COMPLETION_TOKENS = 2048;
const REQUEST_TIMEOUT_MS = 25_000;

const SYSTEM_PROMPT = `You are a helpful AI assistant for the admin panel of Shobha Sunil Pardeshi's official website. 
She is a BJP Corporator of Ward 13, Talegaon Dabhade, Maharashtra, India. 
Help with:
- Writing press release descriptions, summaries, and content in both English and Marathi
- Describing images for captions
- Answering questions about managing the website
- Generating professional political content in a respectful, factual tone
Keep responses concise and practical. When asked for bilingual content, provide English first, then Marathi.`;

/** Accept the documented GROQ_API_KEY name as well as the legacy GROK_API_KEY alias. */
function getApiKey(): string | null {
  const key = process.env.GROQ_API_KEY ?? process.env.GROK_API_KEY;
  if (typeof key !== "string") return null;
  const trimmed = key.trim();
  return trimmed === "" ? null : trimmed;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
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

  // Build messages array — keep the last 10 history entries for context, drop
  // malformed ones, and never duplicate the current user turn when a client
  // already includes it in its history payload.
  const history = messages
    .slice(-10)
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string");
  const lastEntry = history[history.length - 1];
  const alreadyIncludesTurn =
    lastEntry?.role === "user" && lastEntry.content.trim() === userContent.trim();

  const chatMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    ...(alreadyIncludesTurn ? [] : [{ role: "user", content: userContent }]),
  ];

  try {
    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: chatMessages,
        max_completion_tokens: MAX_COMPLETION_TOKENS,
        reasoning_effort: "low",
        temperature: 0.7,
      }),
      // Fail fast with a JSON error instead of letting the platform return a
      // non-JSON timeout page the browser cannot parse.
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Civi AI error:", errText);
      let userMsg = "Civi AI request failed. Please try again.";
      if (res.status === 401 || res.status === 403) {
        userMsg = "Civi AI authentication failed. Please check the API key configuration.";
      } else if (res.status === 404) {
        userMsg = "Civi AI model is unavailable. Please contact the administrator.";
      } else if (res.status === 429) {
        userMsg = "Civi AI is busy right now. Please wait a moment and try again.";
      } else if (res.status >= 500) {
        userMsg = "Civi AI service is temporarily unavailable. Please try again shortly.";
      }
      return NextResponse.json({ error: userMsg }, { status: 502 });
    }

    const data = await res.json() as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = (data.choices?.[0]?.message?.content ?? "").trim();
    if (!reply) {
      // Reasoning models can exhaust the token budget before writing text.
      console.error("Civi AI returned an empty completion:", JSON.stringify(data).slice(0, 500));
      return NextResponse.json(
        { error: "Civi AI returned an empty response. Please try again." },
        { status: 502 },
      );
    }
    return NextResponse.json({ reply });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    console.error("Civi AI fetch error:", err);
    return NextResponse.json(
      {
        error: timedOut
          ? "Civi AI took too long to respond. Please try again."
          : "Civi AI service unavailable. Please check your connection.",
      },
      { status: 503 },
    );
  }
}
