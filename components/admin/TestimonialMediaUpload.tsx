"use client";

import { useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import { Label } from "@/components/ui/label";

/**
 * Client wrapper used by the server-rendered admin testimonials page.
 * Renders the ImageUpload component and auto-detects/sets the mediaType
 * hidden input based on the uploaded/pasted URL.
 */
export default function TestimonialMediaUpload({
  defaultUrl = "",
  defaultType = "",
  suffix,
}: {
  defaultUrl?: string;
  defaultType?: string;
  suffix: string;
}) {
  function detectType(url: string): string {
    if (!url) return "";
    if (/\.(mp4|mov|webm|avi|mkv)$/i.test(url) || url.includes("/video/")) return "VIDEO";
    return "PHOTO";
  }

  const [mediaType, setMediaType] = useState(defaultType || detectType(defaultUrl));

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium text-[var(--text-primary)]">
        Media (Photo or Video)
      </Label>

      {/* ImageUpload writes to the hidden input via its `name` prop */}
      <ImageUpload
        name="mediaUrl"
        label=""
        defaultValue={defaultUrl}
        accept="image/*,video/*"
        onAiCaption={() => {}}
      />

      {/* Auto-detect type; hidden input carries value to server action */}
      <input type="hidden" name="mediaType" value={mediaType} />

      {/* Manual override in case auto-detect is wrong */}
      <div className="flex items-center gap-3">
        <Label className="text-xs text-[var(--text-secondary)] shrink-0">Type override:</Label>
        <select
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
          className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-saffron/50"
        >
          <option value="">None</option>
          <option value="PHOTO">Photo</option>
          <option value="VIDEO">Video</option>
        </select>
        <span className="text-xs text-[var(--text-secondary)]">
          (auto-detected from URL if left as-is)
        </span>
      </div>
    </div>
  );
}
