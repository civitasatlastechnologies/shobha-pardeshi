import { NextResponse } from "next/server";
import { getDb } from "@/src/lib/db";

// Bilingual route-level messages. The client sends its active locale in the
// request body; English is used whenever it is absent or unknown.
const MESSAGES = {
  invalid: {
    en: "Please provide your name, a valid phone number and a message.",
    mr: "कृपया तुमचे नाव, वैध दूरध्वनी क्रमांक आणि संदेश द्या.",
  },
  unavailable: {
    en: "The contact service is temporarily unavailable. Please try again later or reach the ward office directly.",
    mr: "संपर्क सेवा सध्या उपलब्ध नाही. कृपया नंतर पुन्हा प्रयत्न करा किंवा कार्यालयाशी संपर्क साधा.",
  },
  success: {
    en: "Thank you! Your message has reached the corporator office.",
    mr: "धन्यवाद! तुमचा संदेश पार्षद कार्यालयात पोहोचला आहे.",
  },
  failure: {
    en: "Could not save your message. Please try again later.",
    mr: "संदेश जतन करता आला नाही. कृपया नंतर पुन्हा प्रयत्न करा.",
  },
} as const;

function pick(locale: unknown, key: keyof typeof MESSAGES): string {
  return locale === "mr" ? MESSAGES[key].mr : MESSAGES[key].en;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, message: pick(undefined, "invalid") },
      { status: 400 },
    );
  }

  const name = asString(body.name);
  const phone = asString(body.phone);
  const message = asString(body.message);
  const locale = body.locale;
  const phoneDigits = phone.replace(/\D/g, "");

  const valid =
    name.length > 0 &&
    message.length > 0 &&
    phoneDigits.length >= 10 &&
    phoneDigits.length <= 15;

  if (!valid) {
    return NextResponse.json(
      { ok: false, message: pick(locale, "invalid") },
      { status: 400 },
    );
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { ok: false, message: pick(locale, "unavailable") },
      { status: 503 },
    );
  }

  try {
    await db.contactSubmission.create({
      data: { name, phone, message },
    });
    return NextResponse.json(
      { ok: true, message: pick(locale, "success") },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: pick(locale, "failure") },
      { status: 503 },
    );
  }
}
