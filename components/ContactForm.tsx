"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

type Status = "idle" | "sending" | "success" | "error";

export default function ContactForm() {
  const t = useTranslations("contactPage.form");
  const locale = useLocale();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");

  const update = (field: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const digits = form.phone.replace(/\D/g, "");
    if (!form.name.trim()) {
      setStatus("error");
      setFeedback(t("nameRequired"));
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setStatus("error");
      setFeedback(t("phoneInvalid"));
      return;
    }
    if (!form.message.trim()) {
      setStatus("error");
      setFeedback(t("messageRequired"));
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
          locale,
        }),
      });
      const data: { ok?: boolean; message?: string } = await response
        .json()
        .catch(() => ({}));

      if (response.ok && data.ok) {
        setStatus("success");
        setFeedback(data.message ?? t("successFallback"));
        setForm({ name: "", phone: "", message: "" });
      } else {
        setStatus("error");
        setFeedback(data.message ?? t("error"));
      }
    } catch {
      setStatus("error");
      setFeedback(t("error"));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1 block text-xs font-medium uppercase tracking-widest text-white/70"
        >
          {t("name")}
        </label>
        <input
          id="contact-name"
          type="text"
          value={form.name}
          onChange={update("name")}
          required
          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white placeholder-white/40 backdrop-blur-md focus:border-saffron focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-phone"
          className="mb-1 block text-xs font-medium uppercase tracking-widest text-white/70"
        >
          {t("phone")}
        </label>
        <input
          id="contact-phone"
          type="tel"
          value={form.phone}
          onChange={update("phone")}
          required
          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white placeholder-white/40 backdrop-blur-md focus:border-saffron focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1 block text-xs font-medium uppercase tracking-widest text-white/70"
        >
          {t("message")}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={form.message}
          onChange={update("message")}
          required
          className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white placeholder-white/40 backdrop-blur-md focus:border-saffron focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="saffron-gradient w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-navy transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {status === "sending" ? t("submitting") : t("submit")}
      </button>

      {feedback ? (
        <p
          role="status"
          className={`text-sm ${
            status === "success" ? "text-green-400" : "text-red-300"
          }`}
        >
          {feedback}
        </p>
      ) : null}
    </form>
  );
}
