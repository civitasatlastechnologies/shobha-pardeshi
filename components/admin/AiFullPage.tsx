"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
  file?: { name: string; type: string };
}

const QUICK_PROMPTS = [
  { en: "Write a press release about road repair in Ward 13", mr: "प्रभाग १३ मधील रस्ते दुरुस्तीबद्दल प्रेस रिलीज लिहा" },
  { en: "Generate a Marathi speech for Women's Day event", mr: "महिला दिनाच्या कार्यक्रमासाठी मराठी भाषण तयार करा" },
  { en: "Summarise TDMC corporator duties", mr: "TDMC पार्षदाच्या कर्तव्यांचा सारांश द्या" },
  { en: "Draft a complaint letter for streetlight issue", mr: "पथदिव्याच्या समस्येसाठी तक्रार पत्र तयार करा" },
  { en: "Create ward development plan points", mr: "प्रभाग विकास योजनेचे मुद्दे तयार करा" },
  { en: "Write bilingual caption for community event photo", mr: "सामुदायिक कार्यक्रमाच्या फोटोसाठी द्विभाषिक कॅप्शन लिहा" },
];

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB text/doc limit

export default function AiFullPage({ locale }: { locale: string }) {
  const isMr = locale === "mr";
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: isMr
        ? "नमस्ते! मी सिव्ही आय आहे — तालुका परिषद पार्षद शोभा सुनील परदेशी यांचा (प्रभाग १३, तळेगाव दाभाडे) समर्पित एआय साहाय्यक.\n\n✅ मी काय करू शकतो:\n• प्रेस रिलीज, भाषणे आणि पत्रे लिहिणे\n• इंग्रजी ↔ मराठी अनुवाद\n• फोटो कॅप्शन आणि सोशल मीडिया मजकूर तयार करणे\n• अपलोड केलेल्या कागदपत्रांचे विश्लेषण करणे\n• परिषद व पार्षद कार्याविषयी प्रश्नांची उत्तरे देणे\n\nआपल्याला काय मदत हवी आहे?"
        : "Namaste! I am Civi AI — the dedicated AI assistant for TDMC Corporator Shobha Sunil Pardeshi, Ward 13, Talegaon Dabhade.\n\n✅ What I can do:\n• Write press releases, speeches and letters\n• Translate English ↔ Marathi\n• Generate photo captions and social media posts\n• Analyse uploaded documents\n• Answer questions about TDMC and corporator work\n\nHow can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ name: string; type: string; content: string } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string ?? "");
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsText(file, "utf-8");
    });
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`File too large (max 5 MB). "${file.name}" is ${(file.size / 1024 / 1024).toFixed(1)} MB.`);
      e.target.value = "";
      return;
    }
    const allowed = ["text/plain", "text/csv", "application/json", "text/html", "text/markdown",
      "application/pdf", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.some((t) => file.type === t || file.name.match(/\.(txt|csv|json|md|html|pdf|doc|docx)$/i))) {
      setFileError("Unsupported file type. Upload .txt, .csv, .json, .md, .pdf, .doc or .docx");
      e.target.value = "";
      return;
    }
    try {
      const text = await readFileAsText(file);
      setPendingFile({ name: file.name, type: file.type, content: text.slice(0, 20000) });
    } catch {
      setFileError("Could not read the file. Try a plain text (.txt) version.");
    }
    e.target.value = "";
  }

  async function send(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text && !pendingFile) return;
    if (loading) return;

    let userContent = text;
    if (pendingFile) {
      userContent = `${text ? text + "\n\n" : ""}[Attached file: ${pendingFile.name}]\n\n${pendingFile.content.slice(0, 8000)}`;
    }

    const userMsg: Message = {
      role: "user",
      content: text || `Analyse this document: ${pendingFile?.name}`,
      ...(pendingFile ? { file: { name: pendingFile.name, type: pendingFile.type } } : {}),
    };

    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setPendingFile(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mode: "chat",
          message: userContent,
          // history for context only: drop the greeting (index 0) and the
          // current user turn — the API appends the current message itself.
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
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  function clearFile() { setPendingFile(null); setFileError(null); }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header */}
      <div className="admin-card rounded-2xl px-6 py-4 flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-saffron to-orange-400 text-white text-xl font-black shadow-lg">
          AI
        </div>
        <div>
          <h1 className="text-lg font-bold text-[var(--text-primary)]">Civi AI — TDMC Corporator Assistant</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {isMr
              ? "TDMC पार्षद शोभा सुनील परदेशी यांच्यासाठी — प्रेस रिलीज, भाषणे, अनुवाद, कागदपत्र विश्लेषण"
              : "For TDMC Corporator Shobha Sunil Pardeshi — press releases, speeches, translations, document analysis"}
          </p>
        </div>
        <div className="ml-auto shrink-0">
          <span className="rounded-full border border-bjpgreen/40 bg-bjpgreen/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-bjpgreen">
            ● Online
          </span>
        </div>
      </div>

      {/* Chat area */}
      <div className="admin-card flex-1 flex flex-col rounded-2xl overflow-hidden" style={{ minHeight: "55vh" }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-saffron to-orange-400 text-white text-xs font-bold mt-0.5">
                  AI
                </div>
              )}
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow ${
                  msg.role === "user"
                    ? "saffron-gradient text-white rounded-br-sm"
                    : "bg-white/8 border border-white/10 text-[var(--text-primary)] rounded-bl-sm"
                }`}
              >
                {msg.file && (
                  <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-saffron/30 bg-saffron/10 px-2 py-1 text-[10px] font-semibold text-saffron">
                    📎 {msg.file.name}
                  </div>
                )}
                {msg.content}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[var(--text-secondary)] mt-0.5">
                  You
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-saffron to-orange-400 text-white text-xs font-bold">AI</div>
              <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/8 px-4 py-3">
                <div className="flex gap-1.5 items-center">
                  <span className="h-2 w-2 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 rounded-full bg-saffron animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span className="ml-2 text-xs text-[var(--text-secondary)]">{isMr ? "सिव्ही आय विचार करत आहे…" : "Civi AI is thinking…"}</span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts — show when chat is fresh */}
        {messages.length <= 1 && (
          <div className="border-t border-white/10 px-4 py-3">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Quick starts</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => send(isMr ? p.mr : p.en)}
                  className="rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1.5 text-[11px] text-saffron hover:bg-saffron hover:text-white transition-colors"
                >
                  {isMr ? p.mr : p.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pending file preview */}
        {pendingFile && (
          <div className="border-t border-white/10 px-4 py-2 flex items-center gap-2 bg-saffron/5">
            <span className="text-lg">📎</span>
            <span className="text-xs font-semibold text-saffron flex-1 truncate">{pendingFile.name}</span>
            <span className="text-[10px] text-[var(--text-secondary)]">{(pendingFile.content.length / 1000).toFixed(0)}k chars</span>
            <button type="button" onClick={clearFile} className="text-xs text-red-400 hover:text-red-300 px-1">✕</button>
          </div>
        )}
        {fileError && (
          <div className="border-t border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-red-300 flex items-center justify-between gap-2">
            <span>❌ {fileError}</span>
            <button type="button" onClick={() => setFileError(null)} className="text-red-400 hover:text-red-300">✕</button>
          </div>
        )}

        {/* Input bar */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-end gap-2">
            {/* File attach */}
            <button
              type="button"
              title="Attach a document for analysis"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-[var(--text-secondary)] hover:bg-saffron/10 hover:text-saffron hover:border-saffron/40 transition-colors"
            >
              📎
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,.json,.md,.html,.pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
            />

            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={isMr ? "Civi AI ला विचारा… (Enter पाठवतो, Shift+Enter नवीन ओळ)" : "Ask Civi AI… (Enter to send, Shift+Enter for newline)"}
              rows={2}
              className="flex-1 resize-none rounded-xl border border-white/20 bg-white/5 px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-saffron/50 focus:outline-none focus:ring-1 focus:ring-saffron/30"
            />
            <Button
              type="button"
              onClick={() => send()}
              disabled={loading || (!input.trim() && !pendingFile)}
              className="saffron-gradient h-10 w-10 shrink-0 p-0 text-white shadow-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
              </svg>
            </Button>
          </div>
          <p className="mt-1.5 text-[10px] text-[var(--text-secondary)] text-center">
            {isMr
              ? "📎 .txt .pdf .doc .docx फाइल्स अपलोड करा — Civi AI त्यांचे विश्लेषण करेल"
              : "📎 Attach .txt .pdf .doc .docx — Civi AI will read and analyse it"}
          </p>
        </div>
      </div>
    </div>
  );
}
