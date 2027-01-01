"use client";

// Instagram-style multi-media manager for a gallery work: pick several
// image/video files at once, preview them before upload, upload each (or all)
// to Cloudinary via /api/admin/upload, then reorder, caption and remove the
// work's media. The current ordered list is serialized into a hidden
// "mediaJson" input so the parent form posts it with the work save.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB

export type ManagedMedia = {
  id?: string;
  type: "PHOTO" | "VIDEO";
  url: string;
  captionEn: string | null;
  captionMr: string | null;
};

type PendingFile = {
  key: string;
  file: File;
  preview: string;
  type: "PHOTO" | "VIDEO";
  error: string | null;
  progress: number; // 0-100 upload progress
};

type Props = {
  media: ManagedMedia[];
  labels: Record<string, string>;
};

function isVideoSrc(src: string): boolean {
  return src.includes("video") || /\.(mp4|mov|webm|avi)$/i.test(src);
}

export default function WorkMediaManager({ media, labels }: Props) {
  const t = (key: string) => labels[key] ?? key;

  const [entries, setEntries] = useState<ManagedMedia[]>(media);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [uploadingAll, setUploadingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function serialize(list: ManagedMedia[]): string {
    return JSON.stringify(
      list.map((entry) => ({
        ...(entry.id ? { id: entry.id } : {}),
        type: entry.type,
        url: entry.url,
        captionEn: entry.captionEn ?? "",
        captionMr: entry.captionMr ?? "",
      })),
    );
  }

  function pickFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    const next: PendingFile[] = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith("video") ? "VIDEO" : "PHOTO",
      error:
        file.size > MAX_UPLOAD_BYTES
          ? `${file.name} — max ${MAX_UPLOAD_BYTES / 1024 / 1024}MB`
          : null,
      progress: 0,
    }));
    setPending((prev) => [...prev, ...next]);
    event.target.value = "";
  }

  function setPendingProgress(key: string, progress: number) {
    setPending((prev) =>
      prev.map((entry) => (entry.key === key ? { ...entry, progress } : entry)),
    );
  }

  // XHR upload so the browser can report real upload progress per file —
  // fetch() cannot, which made multi-file uploads look frozen.
  function uploadWithProgress(item: PendingFile): Promise<string> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.withCredentials = true; // send session cookie so /api/admin/upload doesn't 401
      xhr.open("POST", "/api/admin/upload");
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          setPendingProgress(item.key, Math.round((event.loaded / event.total) * 100));
        }
      });
      xhr.addEventListener("load", () => {
        try {
          const data = JSON.parse(xhr.responseText) as { url?: string; error?: string };
          if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url);
          else reject(new Error(data.error ?? "upload failed"));
        } catch {
          reject(new Error("upload failed"));
        }
      });
      xhr.addEventListener("error", () => reject(new Error("network error")));
      xhr.addEventListener("abort", () => reject(new Error("aborted")));
      const body = new FormData();
      body.append("file", item.file);
      xhr.send(body);
    });
  }

  async function uploadOne(item: PendingFile) {
    if (item.file.size > MAX_UPLOAD_BYTES) return;
    setBusyKey(item.key);
    setError(null);
    try {
      const url = await uploadWithProgress(item);
      setEntries((prev) => [
        ...prev,
        {
          type: item.type,
          url,
          captionEn: "",
          captionMr: "",
        },
      ]);
      setPending((prev) => prev.filter((entry) => entry.key !== item.key));
      URL.revokeObjectURL(item.preview);
    } catch (err) {
      setError(err instanceof Error && err.message !== "upload failed" && err.message !== "network error" && err.message !== "aborted" ? err.message : t("uploadFailed"));
    } finally {
      setBusyKey(null);
    }
  }

  async function uploadAll() {
    const queue = pending.filter((item) => item.file.size <= MAX_UPLOAD_BYTES);
    if (queue.length === 0) return;
    setUploadingAll(true);
    try {
      // Upload up to 3 files in parallel — dramatically faster for multi-select.
      const concurrency = 3;
      let cursor = 0;
      const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
        while (cursor < queue.length) {
          const item = queue[cursor++];
          await uploadOne(item);
        }
      });
      await Promise.all(workers);
    } finally {
      setUploadingAll(false);
    }
  }

  function removePending(item: PendingFile) {
    URL.revokeObjectURL(item.preview);
    setPending((prev) => prev.filter((entry) => entry.key !== item.key));
  }

  function moveEntry(index: number, direction: -1 | 1) {
    setEntries((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function updateEntry(index: number, patch: Partial<ManagedMedia>) {
    setEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function removeEntry(index: number) {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      {/* Hidden serialized state posted with the parent form */}
      <input type="hidden" name="mediaJson" value={serialize(entries)} />

      {/* Multi-file picker */}
      <div className="flex flex-wrap items-center gap-2">
        <Label className="text-sm font-medium">{t("addMedia")}</Label>
        <label className="cursor-pointer rounded-full border border-saffron/40 bg-saffron/10 px-4 py-1.5 text-xs font-semibold text-saffron transition-colors hover:bg-saffron hover:text-white">
          {t("chooseMedia")}
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={pickFiles}
            className="hidden"
          />
        </label>
        {pending.some((item) => item.file.size <= MAX_UPLOAD_BYTES) && (
          <Button
            type="button"
            size="sm"
            onClick={uploadAll}
            disabled={busyKey !== null || uploadingAll}
            className="saffron-gradient h-auto px-4 py-1.5 text-xs font-semibold text-white"
          >
            {uploadingAll || busyKey !== null ? t("uploadingMedia") : t("uploadAll")}
          </Button>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
          ❌ {error}
        </p>
      )}

      {/* Pending (not yet uploaded) files */}
      {pending.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-amber-300">{t("pendingUpload")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {pending.map((item) => (
              <div key={item.key} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="relative overflow-hidden rounded-lg">
                  {item.type === "VIDEO" ? (
                    <video
                      src={item.preview}
                      controls
                      preload="metadata"
                      muted
                      playsInline
                      className="max-h-40 w-full bg-black object-contain"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.preview}
                      alt={item.file.name}
                      className="max-h-40 w-full object-cover"
                    />
                  )}
                </div>
                <p className="mt-2 truncate text-xs text-[var(--text-secondary)]">
                  {item.file.name}
                </p>
                {item.error && (
                  <p className="mt-1 text-xs text-red-300">❌ {item.error}</p>
                )}
                {item.progress > 0 && !item.error && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-saffron transition-[width] duration-150"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-saffron">
                      {item.progress}%{busyKey === item.key ? ` · ${t("uploadingMedia")}` : ""}
                    </p>
                  </div>
                )}
                <div className="mt-2 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => uploadOne(item)}
                    disabled={busyKey !== null || item.error !== null}
                    className="text-xs"
                  >
                    {busyKey === item.key ? t("uploadingMedia") : t("uploadMedia")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => removePending(item)}
                    className="text-xs"
                  >
                    {t("removeMedia")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved / uploaded media */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/15 px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
            {t("none")}
          </p>
        ) : (
          entries.map((entry, index) => (
            <div key={entry.id ?? `new-${index}-${entry.url}`} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
                <div className="overflow-hidden rounded-lg">
                  {entry.type === "VIDEO" || isVideoSrc(entry.url) ? (
                    <video
                      src={entry.url}
                      controls
                      preload="metadata"
                      muted
                      playsInline
                      className="h-36 w-full bg-black object-contain"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.url}
                      alt={entry.captionEn ?? entry.captionMr ?? "media"}
                      className="h-36 w-full object-cover"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-saffron/30 bg-saffron/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-saffron">
                      {entry.type === "PHOTO" ? t("photo") : t("video")} · #{index + 1}
                    </span>
                    <Button type="button" size="sm" variant="secondary" onClick={() => moveEntry(index, -1)} disabled={index === 0} className="h-auto px-2 py-1 text-xs">
                      ⬆ {t("moveUp")}
                    </Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => moveEntry(index, 1)} disabled={index === entries.length - 1} className="h-auto px-2 py-1 text-xs">
                      ⬇ {t("moveDown")}
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => removeEntry(index)} className="h-auto px-2 py-1 text-xs">
                      🗑 {t("removeMedia")}
                    </Button>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={entry.captionEn ?? ""}
                      onChange={(e) => updateEntry(index, { captionEn: e.target.value })}
                      placeholder={t("captionEn")}
                      className="text-xs"
                    />
                    <Input
                      value={entry.captionMr ?? ""}
                      onChange={(e) => updateEntry(index, { captionMr: e.target.value })}
                      placeholder={t("captionMr")}
                      className="text-xs"
                    />
                  </div>
                  <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">{entry.url}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
