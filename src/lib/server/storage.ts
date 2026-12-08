import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Local-disk storage for artwork and orders.
 * Works on a VPS / Docker / Render / Railway with a persistent disk.
 * On serverless hosting (Vercel) the disk is temporary: swap these
 * functions for Vercel Blob / S3 / R2 and a database before going live.
 */
const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), ".data");

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
/** Full-quality original design files (AI, PSD, EPS…). Never shown on the site. */
const ORIGINAL_DIR = path.join(DATA_DIR, "originals");
const ORDER_DIR = path.join(DATA_DIR, "orders");

const SAFE_NAME = /^[a-zA-Z0-9_-]+(\.[a-z0-9]+)?$/;

function safePath(dir: string, name: string) {
  if (!SAFE_NAME.test(name)) throw new Error("Invalid file name");
  return path.join(dir, name);
}

type FileKind = "artwork" | "original";
const dirFor = (kind: FileKind) => (kind === "original" ? ORIGINAL_DIR : UPLOAD_DIR);

export async function saveUpload(name: string, bytes: Uint8Array, kind: FileKind = "artwork") {
  const dir = dirFor(kind);
  await mkdir(dir, { recursive: true });
  await writeFile(safePath(dir, name), bytes, { flag: "wx" });
}

export async function readUpload(name: string, kind: FileKind = "artwork"): Promise<Buffer | null> {
  try {
    return await readFile(safePath(dirFor(kind), name));
  } catch {
    return null;
  }
}

export async function writeOrderFile(id: string, data: unknown) {
  await mkdir(ORDER_DIR, { recursive: true });
  await writeFile(safePath(ORDER_DIR, `${id}.json`), JSON.stringify(data, null, 2));
}

export async function readOrderFile<T>(id: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(safePath(ORDER_DIR, `${id}.json`), "utf8")) as T;
  } catch {
    return null;
  }
}
