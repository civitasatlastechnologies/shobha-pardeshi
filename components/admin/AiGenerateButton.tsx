"use client";

import { useState } from "react";

interface AiGenerateButtonProps {
  mode: "describe" | "suggest" | "caption";
  title?: string;
  imageUrl?: string;
  onResult: (text: string) => void;
  onError?: (message: string) => void;
  label?: string;
}

export default function AiGenerateButton({
  mode,
  title,
  imageUrl,
  onResult,
  onError,
  label = "✨ Civi AI Generate",
}: AiGenerateButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function fail(message: string) {
    setError(message);
    onError?.(message);
  }

  async function generate() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, title, imageUrl }),
      });
      const data = (await res.json().catch(() => null)) as { reply?: string; error?: string } | null;
      if (data?.reply) {
        onResult(data.reply);
        return;
      }
      fail(data?.error ?? `Civi AI request failed (HTTP ${res.status}).`);
    } catch {
      fail("Could not reach Civi AI — network error. Is the server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={generate}
        disabled={loading}
        title={error ?? undefined}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
          error
            ? "border-red-400/40 bg-red-500/10 text-red-300"
            : "border-saffron/40 bg-saffron/10 text-saffron hover:bg-saffron hover:text-white"
        }`}
      >
        {loading ? (
          <>
            <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Generating…
          </>
        ) : error ? (
          "⚠ Civi AI failed — retry"
        ) : (
          label
        )}
      </button>
    </>
  );
}
