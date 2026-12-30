"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

interface ImageUploadProps {
  name: string;
  label: string;
  defaultValue?: string;
  accept?: string;
}

// Combined URL field + Cloudinary upload control used by the admin forms.
// The text input keeps the native name so the surrounding server form
// submits either a pasted URL or the URL produced by a successful upload.
export default function ImageUpload({
  name,
  label,
  defaultValue = "",
  accept = "image/*,video/*",
}: ImageUploadProps) {
  const t = useTranslations("admin");
  const [url, setUrl] = useState(defaultValue);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    setFile(picked);
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(picked ? URL.createObjectURL(picked) : null);
    if (picked && picked.size > MAX_UPLOAD_BYTES) {
      setError(t("fileTooLarge"));
    }
  }

  async function upload() {
    if (!file) {
      setError(t("noFile"));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(t("fileTooLarge"));
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.url) {
        setError(data.error ?? t("uploadFailed"));
        return;
      }
      setUrl(data.url);
    } catch {
      setError(t("uploadFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${name}-url`}>{label}</Label>
      <Input
        id={`${name}-url`}
        name={name}
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="https://…"
      />
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept={accept}
          onChange={pickFile}
          className="text-xs text-white/60 file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-saffron/20 file:px-2 file:py-1 file:text-xs file:text-saffron"
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={upload}
          disabled={busy}
        >
          {busy ? t("uploading") : t("upload")}
        </Button>
      </div>
      {preview && preview.startsWith("blob:") && file?.type.startsWith("image/") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          className="h-24 w-24 rounded-lg object-cover ring-1 ring-white/20"
        />
      ) : null}
      <p className="text-xs text-white/50">{t("urlOrUpload")}</p>
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
