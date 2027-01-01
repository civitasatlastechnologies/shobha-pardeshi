"use client";

import { useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import AiGenerateButton from "@/components/admin/AiGenerateButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export interface PRData {
  id?: string;
  titleEn: string;
  titleMr: string;
  summaryEn: string;
  summaryMr: string;
  contentEn: string;
  contentMr: string;
  imageUrl: string | null;
  sourceUrl: string | null;
  publishedAt: string; // ISO date string YYYY-MM-DD
  order: number;
  visible: boolean;
}

interface PressFormProps {
  locale: string;
  pr?: PRData;
  mode: "create" | "edit";
  createAction?: (data: FormData) => Promise<void>;
  updateAction?: (data: FormData) => Promise<void>;
  accentColor?: "saffron" | "green";
  onAiError?: (message: string) => void;
}

export default function PressForm({
  locale,
  pr,
  mode,
  createAction,
  updateAction,
  accentColor = "saffron",
  onAiError,
}: PressFormProps) {
  const [titleEn, setTitleEn] = useState(pr?.titleEn ?? "");
  const [titleMr, setTitleMr] = useState(pr?.titleMr ?? "");
  const [summaryEn, setSummaryEn] = useState(pr?.summaryEn ?? "");
  const [summaryMr, setSummaryMr] = useState(pr?.summaryMr ?? "");
  const [contentEn, setContentEn] = useState(pr?.contentEn ?? "");
  const [contentMr, setContentMr] = useState(pr?.contentMr ?? "");
  const [imageUrl, setImageUrl] = useState(pr?.imageUrl ?? "");
  const [sourceUrl, setSourceUrl] = useState(pr?.sourceUrl ?? "");
  const [visible, setVisible] = useState(pr?.visible ?? true);
  const [aiError, setAiError] = useState<string | null>(null);

  function reportAiError(message: string) {
    setAiError(message);
    onAiError?.(message);
  }

  const action = mode === "create" ? createAction : updateAction;

  function applyAiResult(text: string) {
    const lines = text.split("\n").filter((l) => l.trim());
    const mrIdx = lines.findIndex((l) => /marathi|मराठी|२\)|2\)/i.test(l));
    if (mrIdx > 0) {
      const en = lines.slice(0, mrIdx).map((l) => l.replace(/^(1\)|english[:\s]*)/i, "").trim()).join(" ");
      const mr = lines.slice(mrIdx).map((l) => l.replace(/^(2\)|marathi[:\s]*)/i, "").trim()).join(" ");
      if (en && !summaryEn) setSummaryEn(en);
      if (mr && !summaryMr) setSummaryMr(mr);
    } else if (!summaryEn) {
      setSummaryEn(text);
    }
  }

  const btnClass =
    accentColor === "saffron"
      ? "saffron-gradient text-white font-semibold px-6 hover:opacity-90"
      : "green-gradient text-white font-semibold px-6 hover:opacity-90";

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {pr?.id && <input type="hidden" name="id" value={pr.id} />}
      {/* Hidden synced fields */}
      <input type="hidden" name="imageUrl" value={imageUrl} />
      <input type="hidden" name="visible" value={visible ? "on" : ""} />

      {aiError && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-red-300">
          <span>❌ {aiError}</span>
          <button type="button" onClick={() => setAiError(null)} className="text-red-400 hover:text-red-300">✕</button>
        </div>
      )}

      {/* Titles */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">📝 Titles</Label>
          <AiGenerateButton
            mode="suggest"
            title={titleEn || titleMr}
            onResult={applyAiResult}
            onError={reportAiError}
            label="✨ AI: Auto Summary"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs text-[var(--text-secondary)]">English *</Label>
            <Input
              name="titleEn"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="Press release title in English"
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-[var(--text-secondary)]">मराठी *</Label>
            <Input
              name="titleMr"
              value={titleMr}
              onChange={(e) => setTitleMr(e.target.value)}
              placeholder="मराठीत शीर्षक"
              required
            />
          </div>
        </div>
      </div>

      {/* Summaries */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold">📋 Summary (shown on listing page)</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Textarea
            name="summaryEn"
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            placeholder="Short English summary…"
            rows={2}
          />
          <Textarea
            name="summaryMr"
            value={summaryMr}
            onChange={(e) => setSummaryMr(e.target.value)}
            placeholder="मराठी सारांश…"
            rows={2}
          />
        </div>
      </div>

      {/* Full content */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold">📄 Full Content (shown on detail page)</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Textarea
            name="contentEn"
            value={contentEn}
            onChange={(e) => setContentEn(e.target.value)}
            placeholder="Full English content…"
            rows={5}
          />
          <Textarea
            name="contentMr"
            value={contentMr}
            onChange={(e) => setContentMr(e.target.value)}
            placeholder="संपूर्ण मराठी मजकूर…"
            rows={5}
          />
        </div>
      </div>

      {/* Image upload */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">📸 Image (optional)</Label>
          <AiGenerateButton
            mode="caption"
            title={titleEn}
            imageUrl={imageUrl || undefined}
            onResult={(r) => { if (!summaryEn) setSummaryEn(r); }}
            onError={reportAiError}
            label="✨ AI Caption"
          />
        </div>
        <ImageUpload
          name="_imageUrl_display"
          defaultValue={imageUrl}
          onAiCaption={(url) => setImageUrl(url)}
        />
        {imageUrl && !imageUrl.includes("PLACEHOLDER") && (
          <p className="text-xs text-bjpgreen">
            ✅ Image URL set: <span className="font-mono break-all opacity-70">{imageUrl.slice(0, 60)}…</span>
          </p>
        )}
      </div>

      {/* Source URL */}
      <div className="space-y-1">
        <Label className="text-sm font-semibold">
          🔗 Source URL <span className="font-normal text-[var(--text-secondary)]">(optional — adds &quot;View Source&quot; button)</span>
        </Label>
        <Input
          name="sourceUrl"
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="https://lokmat.com/article/… (link to news source)"
          className="font-mono text-xs"
        />
      </div>

      {/* Meta: Date, Order, Visible */}
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="space-y-1">
          <Label className="text-xs">📅 Published Date</Label>
          <Input
            name="publishedAt"
            type="date"
            defaultValue={pr?.publishedAt ?? new Date().toISOString().slice(0, 10)}
            className="w-44"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Sort Order</Label>
          <Input
            name="order"
            type="number"
            defaultValue={pr?.order ?? 0}
            className="w-20"
          />
        </div>
        <div className="flex items-center gap-2 pb-0.5">
          <Switch
            id={`vis-${pr?.id ?? "new"}`}
            defaultChecked={visible}
            onChange={(e) => setVisible(e.target.checked)}
          />
          <Label htmlFor={`vis-${pr?.id ?? "new"}`} className="text-sm">
            Visible on site
          </Label>
        </div>
      </div>

      <Button type="submit" className={btnClass}>
        {mode === "create" ? "🚀 Create Press Release" : "💾 Save Changes"}
      </Button>
    </form>
  );
}
