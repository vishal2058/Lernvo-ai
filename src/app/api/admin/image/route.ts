import { randomBytes } from "node:crypto";
import { answer, notAdmin } from "@/lib/admin/auth";
import { explain, isSetUp, saveImage } from "@/lib/admin/github";
import { slugOf } from "@/lib/content/schema";
import { explainDrive, hasDrive, savePhoto } from "@/lib/server/drive";

const MOST = 4 * 1024 * 1024;

/** The real kind of picture, read from its first bytes. SVG is not allowed, because it can hold code. */
function kind(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function POST(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  if (!hasDrive() && !isSetUp()) return answer({ error: "setup", text: "The GitHub key is not set yet." }, 503);
  const bytes = Buffer.from(await request.arrayBuffer());
  const type = kind(bytes);
  if (!type) return answer({ error: "type", text: "Use a JPG, PNG or WebP photo." }, 415);
  if (bytes.length > MOST) return answer({ error: "size", text: "This photo is too large." }, 413);
  const name = slugOf(new URL(request.url).searchParams.get("name") ?? "").slice(0, 40) || "photo";
  if (hasDrive()) {
    try {
      return answer({ path: await savePhoto(bytes, name, type) });
    } catch (e) {
      return answer({ error: "drive", text: explainDrive(e) }, 502);
    }
  }
  try {
    const sha = await saveImage(bytes);
    return answer({ sha, path: `/uploads/${new Date().getFullYear()}/${name}-${randomBytes(4).toString("hex")}.${type}` });
  } catch (e) {
    const { text, status } = explain(e);
    return answer({ error: "github", text }, status);
  }
}
