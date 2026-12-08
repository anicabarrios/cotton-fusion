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
const ORDER_DIR = path.join(DATA_DIR, "orders");

const SAFE_NAME = /^[a-zA-Z0-9_-]+(\.[a-z0-9]+)?$/;

function safePath(dir: string, name: string) {
  if (!SAFE_NAME.test(name)) throw new Error("Invalid file name");
  return path.join(dir, name);
}

export async function saveUpload(name: string, bytes: Uint8Array) {
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(safePath(UPLOAD_DIR, name), bytes, { flag: "wx" });
}

export async function readUpload(name: string): Promise<Buffer | null> {
  try {
    return await readFile(safePath(UPLOAD_DIR, name));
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
