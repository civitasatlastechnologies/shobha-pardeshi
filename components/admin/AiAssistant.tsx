"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AiAssistantProps {
  defaultOpen?: boolean;
  locale?: string;
}

const COPY = {
  en: {
    greeting:
      "Namaste! I am Civi AI — the assistant for TDMC Corporator Shobha Sunil Pardeshi, Ward 13, Talegaon Dabhade.\n\nI can help you:\n• Write press releases, speeches and letters\n• Create content in both English and Marathi\n• Caption photos for the works gallery\n• Answer questions about managing this website\n\nHow can I help you today?",
    headerTitle: "Civi AI Assistant",
    headerSubtitle: "TDMC Corporator's AI helper · Admin only",
    toggleLabel: "Civi AI",
    closeLabel: "Close AI",
    placeholder: "Ask Civi AI in English or Marathi… (Enter to send, Shift+Enter for newline)",
    thinking: "Civi AI is thinking…",
    prompts: [
      "Write a press release summary about road repair work",
      "Translate 'Ward 13 cleanliness drive' to Marathi",
      "Write a short caption for a community event photo",
      "Generate content about women welfare committee work",
    ],
  },
  mr: {
    greeting:
      "नमस्ते! मी सिव्ही आय आहे — तालुका परिषद पार्षद शोभा सुनील परदेशी यांचा (प्रभाग १३, तळेगाव दाभाडे) समर्पित साहाय्यक.\n\nमी तुम्हाला मदत करू शकतो:\n• प्रेस रिलीज, भाषणे व पत्रे लिहिणे\n• इंग्रजी आणि मराठीत संकेतस्थळाचा मजकूर तयार करणे\n• कार्य गॅलरीसाठी फोटो कॅप्शन लिहिणे\n• संकेतस्थळ व्यवस्थापनाविषयी प्रश्नांची उत्तरे देणे\n\nआज तुम्हाला कशी मदत हवी आहे?",
    headerTitle: "सिव्ही आय साहाय्यक",
    headerSubtitle: "पार्षदांचा एआय साहाय्यक · केवळ प्रशासक",
    toggleLabel: "सिव्ही आय",
    closeLabel: "एआय बंद करा",
    placeholder: "सिव्ही आय ला मराठीत किंवा इंग्रजीत विचारा… (Enter पाठवा, Shift+Enter नवीन ओळ)",
    thinking: "सिव्ही आय विचार करत आहे…",
    prompts: [
      "प्रभाग १३ मधील रस्ते दुरुस्तीवर प्रेस रिलीज लिहा",
      "'Ward 13 cleanliness drive' चे मराठी भाषांतर करा",
      "सामुदायिक कार्यक्रमाच्या फोटोसाठी कॅप्शन लिहा",
      "महिला कल्याण समितीच्या कार्यावर मजकूर तयार करा",
    ],
  },
};

export default function AiAssistant({ defaultOpen = false, locale = "en" }: AiAssistantProps) {
  const copy = locale === "mr" ? COPY.mr : COPY.en;
  const [open, setOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: copy.greeting },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // history for context only: drop the greeting (index 0) and the current
        // user turn — the API appends the current message itself.
        body: JSON.stringify({
          mode: "chat",
          message: text,
          messages: history.slice(1, -1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json().catch(() => null)) as { reply?: string; error?: string } | null;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data?.reply ??
            data?.error ??
            `Sorry, something went wrong (HTTP ${res.status}${res.status === 401 ? " — please log in again" : ""}).`,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ Could not reach Civi AI — network error. Is the server running? Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const quickPrompts = copy.prompts;

  return (
    <>
      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-4 py-3 font-semibold text-white shadow-2xl transition-all ${
          open ? "bg-navy/90 border border-white/20 shadow-black/50" : "bg-gradient-to-r from-saffron to-orange-500 shadow-saffron/40 hover:scale-105"
        }`}
        title="AI Assistant"
      >
        {open ? (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
            <span className="text-sm">{copy.closeLabel}</span>
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
              <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
            </svg>
            <span className="text-sm">{copy.toggleLabel}</span>
          </>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 z-50 flex h-[520px] w-[360px] flex-col rounded-2xl border border-white/20 bg-[var(--bg-secondary)] shadow-2xl shadow-black/40 overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-saffron/20 to-orange-500/10 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-white text-sm font-bold">
              AI
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{copy.headerTitle}</p>
              <p className="text-xs text-[var(--text-secondary)]">{copy.headerSubtitle}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "saffron-gradient text-white rounded-br-sm"
                      : "bg-white/10 text-[var(--text-primary)] rounded-bl-sm border border-white/10"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-sm px-3 py-2">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => { setInput(p); inputRef.current?.focus(); }}
                  className="rounded-full border border-saffron/30 bg-saffron/10 px-2 py-1 text-[10px] text-saffron hover:bg-saffron hover:text-white transition-colors"
                >
                  {p.length > 32 ? p.slice(0, 32) + "…" : p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-white/10 p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={copy.placeholder}
                rows={2}
                className="flex-1 resize-none rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-saffron/50 focus:outline-none focus:ring-1 focus:ring-saffron/30"
              />
              <Button
                type="button"
                onClick={send}
                disabled={loading || !input.trim()}
                className="saffron-gradient h-auto px-3 py-2 text-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                  <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
