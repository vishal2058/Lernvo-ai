"use client";

import type { User } from "firebase/auth";
import type { Problem } from "@/lib/content/schema";

export type Item = Record<string, unknown> & { id?: string; _new?: boolean };
export type Content = { data: Record<string, unknown>; base: Record<string, string>; commit: string };
/** A photo in GitHub has a sha and joins the website with the next publish. One in Google Drive is ready at once. */
export type Upload = { path: string; sha?: string };

export class ApiError extends Error {
  constructor(public code: string, text: string, public bad: Problem[] = []) {
    super(text);
  }
}

export async function call<T>(user: User, path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/${path}`, { ...init, headers: { ...init.headers, Authorization: `Bearer ${await user.getIdToken()}` } });
  } catch {
    throw new ApiError("offline", "No connection. Check your internet and try again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? "server", body.text ?? "Something went wrong. Try again.", body.bad);
  return body as T;
}

const WIDEST = 1600;

/** Makes a photo smaller before it is sent, so pages stay fast. Logos keep their clear background. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, WIDEST / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const as = (type: string, q?: number) => new Promise<Blob | null>((done) => c.toBlob(done, type, q));
    let out = await as("image/webp", 0.82);
    // Some phones cannot write WebP and hand back a PNG, which is too heavy for a photo.
    if (out && out.type !== "image/webp" && file.type !== "image/png") out = await as("image/jpeg", 0.86);
    if (!out) throw new Error();
    return out;
  } catch {
    throw new ApiError("type", "This file could not be opened. Use a JPG, PNG or WebP photo.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function upload(user: User, file: File): Promise<Upload & { view: string }> {
  const small = await shrink(file);
  const name = encodeURIComponent(file.name.replace(/\.[^.]+$/, ""));
  const done = await call<Upload>(user, `image?name=${name}`, { method: "POST", body: small, headers: { "Content-Type": small.type } });
  return { ...done, view: URL.createObjectURL(small) };
}
