"use client";

import { useState } from "react";

interface AiGenerateButtonProps {
  mode: "describe" | "suggest" | "caption";
  title?: string;
  imageUrl?: string;
  onResult: (text: string) => void;
  label?: string;
}

export default function AiGenerateButton({
  mode,
  title,
  imageUrl,
  onResult,
  label = "✨ Civi AI Generate",
}: AiGenerateButtonProps) {
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, title, imageUrl }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (data.reply) onResult(data.reply);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={generate}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-full border border-saffron/40 bg-saffron/10 px-3 py-1 text-xs font-semibold text-saffron hover:bg-saffron hover:text-white transition-colors disabled:opacity-50"
    >
      {loading ? (
        <>
          <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Generating…
        </>
      ) : (
        label
      )}
    </button>
  );
}
