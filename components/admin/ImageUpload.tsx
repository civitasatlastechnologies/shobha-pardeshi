"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB

interface ImageUploadProps {
  name: string;
  label?: string;
  defaultValue?: string;
  accept?: string;
  onAiCaption?: (url: string) => void; // callback to fill caption via AI
}

export default function ImageUpload({
  name,
  label = "Media",
  defaultValue = "",
  accept = "image/*,video/*",
  onAiCaption,
}: ImageUploadProps) {
  const [url, setUrl] = useState(defaultValue);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    defaultValue && !defaultValue.includes("PLACEHOLDER") ? defaultValue : null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideo = (src: string) =>
    src.includes("video") || /\.(mp4|mov|webm|avi)$/i.test(src);

  function handleFile(picked: File | null) {
    if (!picked) return;
    setFile(picked);
    setError(null);
    setSuccess(false);
    if (picked.size > MAX_UPLOAD_BYTES) {
      setError(`File too large (max ${MAX_UPLOAD_BYTES / 1024 / 1024}MB)`);
      return;
    }
    const objectUrl = URL.createObjectURL(picked);
    setPreview(objectUrl);
  }

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0] ?? null);
  }

  async function upload() {
    if (!file) { setError("Please select a file first"); return; }
    if (file.size > MAX_UPLOAD_BYTES) { setError("File too large"); return; }

    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json() as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setUrl(data.url);
      setPreview(data.url);
      setSuccess(true);
      onAiCaption?.(data.url);
    } catch {
      setError("Upload failed — check Cloudinary credentials in .env");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setUrl("");
    setPreview(null);
    setFile(null);
    setError(null);
    setSuccess(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-3">
      {label && <Label className="text-sm font-medium">{label}</Label>}

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !preview && fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-all ${
          dragging
            ? "border-saffron bg-saffron/10 scale-[1.01]"
            : preview
            ? "border-white/20 cursor-default"
            : "border-white/20 hover:border-saffron/50 hover:bg-saffron/5"
        }`}
      >
        {preview ? (
          <div className="relative">
            {isVideo(preview) ? (
              <video
                src={preview}
                controls
                className="w-full max-h-56 rounded-xl object-contain bg-black"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-56 rounded-xl object-cover"
              />
            )}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); clear(); }}
              className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-red-500 transition-colors"
              title="Remove"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
            {success && (
              <div className="absolute bottom-2 left-2 rounded-full bg-bjpgreen/90 px-2 py-0.5 text-xs text-white">
                ✅ Uploaded to Cloudinary
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 py-8 px-4 text-center">
            <div className="rounded-full bg-saffron/10 p-3">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-7 w-7 text-saffron">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Drop file here or <span className="text-saffron underline">browse</span>
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Images & videos up to 50MB · JPG, PNG, WebP, MP4, MOV
              </p>
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={pickFile}
        className="hidden"
      />

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2">
        {file && !success && (
          <Button
            type="button"
            onClick={upload}
            disabled={busy}
            className="saffron-gradient text-white text-xs font-semibold px-4 py-2 h-auto"
          >
            {busy ? (
              <span className="flex items-center gap-2">
                <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Uploading…
              </span>
            ) : "☁️ Upload to Cloudinary"}
          </Button>
        )}
        {!file && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs"
          >
            📁 Choose File
          </Button>
        )}
        {preview && (
          <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} className="text-xs">
            🔄 Replace
          </Button>
        )}
      </div>

      {/* OR: paste URL */}
      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-[var(--text-secondary)]">or paste URL</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>
      <Input
        name={name}
        value={url}
        onChange={(e) => { setUrl(e.target.value); if (e.target.value) setPreview(e.target.value); }}
        placeholder="https://res.cloudinary.com/… or any image URL"
        className="font-mono text-xs"
      />

      {error && (
        <p className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-1.5 text-xs text-red-400">
          ❌ {error}
        </p>
      )}
    </div>
  );
}
