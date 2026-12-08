"use client";

import { useId, useRef, useState } from "react";
import type { Artwork } from "@/lib/pricing";
import { UPLOAD_ACCEPT, UPLOAD_MAX_BYTES } from "@/lib/upload-rules";

interface Props {
  label: string;
  value?: Artwork;
  onChange: (artwork: Artwork | undefined) => void;
}

export function ArtworkUpload({ label, value, onChange }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    if (file.size > UPLOAD_MAX_BYTES) {
      setError(`File is too large. Maximum is ${UPLOAD_MAX_BYTES / 1024 / 1024} MB.`);
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Upload failed. Please try again.");
      onChange({ url: data.url, name: data.name });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isPdf = value && /\.pdf$/i.test(value.url);

  return (
    <div className="mt-3">
      {value ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-control)] border border-line bg-card p-2">
          <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-sunk">
            {isPdf ? (
              <span className="text-[10px] font-semibold text-ink-muted">PDF</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- user upload, unknown dimensions
              <img src={value.url} alt="" className="size-full object-contain" />
            )}
          </div>
          <span className="min-w-0 flex-1 truncate text-sm">{value.name}</span>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="min-h-10 rounded-md px-3 text-sm text-clay-deep hover:bg-clay-tint"
          >
            Remove
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-ink/25 bg-card/60 px-4 text-sm text-ink-muted transition-colors hover:border-forest hover:text-forest ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {busy ? "Uploading…" : `Upload artwork for ${label}`}
        </label>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />
      <p className="mt-1.5 text-xs text-ink-muted">PNG, JPG, WEBP or PDF · up to {UPLOAD_MAX_BYTES / 1024 / 1024} MB · 300 dpi recommended</p>
      {error && (
        <p role="alert" className="mt-1 text-sm text-clay-deep">
          {error}
        </p>
      )}
    </div>
  );
}
