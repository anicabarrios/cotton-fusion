"use client";

import { useId, useRef, useState } from "react";
import type { Artwork } from "@/lib/pricing";
import {
  ORIGINAL_ACCEPT,
  ORIGINAL_LABEL,
  ORIGINAL_MAX_BYTES,
  UPLOAD_ACCEPT,
  UPLOAD_MAX_BYTES,
  formatMB,
  originalExtFromName,
  type UploadKind,
} from "@/lib/upload-rules";

interface Props {
  label: string;
  value?: Artwork;
  onChange: (file: Artwork | undefined) => void;
  /** "artwork": preview image shown on the garment. "original": full-quality source file. */
  kind?: UploadKind;
}

const COPY = {
  artwork: {
    accept: UPLOAD_ACCEPT,
    max: UPLOAD_MAX_BYTES,
    button: (label: string) => `Upload a preview image for ${label}`,
    hint: `PNG, JPG, WEBP or PDF, up to ${formatMB(UPLOAD_MAX_BYTES)}. Shown on the garment.`,
  },
  original: {
    accept: ORIGINAL_ACCEPT,
    max: ORIGINAL_MAX_BYTES,
    button: () => "Add your original design file",
    hint: `${ORIGINAL_LABEL}, up to ${formatMB(ORIGINAL_MAX_BYTES)}. We print from this file at full quality.`,
  },
} as const;

/** Uploads with progress (XHR), so large original files don't look stuck. */
function send(file: File, kind: UploadKind, onProgress: (pct: number) => void): Promise<Artwork> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/upload?kind=${kind}`);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const data = xhr.response ?? {};
      if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve({ url: data.url, name: data.name });
      else reject(new Error(data.error ?? "Upload failed. Please try again."));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}

export function ArtworkUpload({ label, value, onChange, kind = "artwork" }: Props) {
  const copy = COPY[kind];
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;

  async function upload(file: File) {
    setError(null);
    if (file.size > copy.max) {
      setError(`File is too large. The limit is ${formatMB(copy.max)}.`);
      return;
    }
    if (kind === "original" && !originalExtFromName(file.name)) {
      setError(`Please choose an ${ORIGINAL_LABEL} file.`);
      return;
    }
    setProgress(0);
    try {
      onChange(await send(file, kind, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const ext = value?.url.split(".").pop()?.toUpperCase();
  const showImage = kind === "artwork" && value && ext !== "PDF";

  return (
    <div className="mt-3">
      {value ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-control)] border border-line bg-card p-2">
          <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-sunk">
            {showImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- user upload, unknown dimensions
              <img src={value.url} alt="" className="size-full object-contain" />
            ) : (
              <span className="text-[10px] font-semibold text-ink-muted">{ext}</span>
            )}
          </div>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm">{value.name}</span>
            <span className="block text-xs text-ink-muted">
              {kind === "original" ? "Original file, used for printing" : "Preview image"}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="min-h-10 rounded-md px-3 text-sm text-madder hover:bg-madder-tint"
          >
            Remove
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`relative flex min-h-14 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-control)] border border-dashed px-4 text-center text-sm transition-colors hover:border-forest hover:text-forest ${
            kind === "original" ? "border-brass/70 bg-transparent text-ink" : "border-ink/25 bg-card/60 text-ink-muted"
          } ${busy ? "pointer-events-none" : ""}`}
        >
          {busy && (
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 bg-forest-tint transition-[width]"
              style={{ width: `${progress}%` }}
            />
          )}
          <span className="relative flex items-center gap-2">
            {kind === "original" ? <FileIcon /> : <UploadIcon />}
            {busy ? `Uploading… ${progress}%` : copy.button(label)}
          </span>
        </label>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={copy.accept}
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
        }}
      />
      {!value && <p className="mt-1.5 text-xs text-ink-muted">{copy.hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-madder">
          {error}
        </p>
      )}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4Z" strokeLinejoin="round" />
      <path d="M14 3v4h4M12 11v6m-3-3h6" strokeLinecap="round" />
    </svg>
  );
}
