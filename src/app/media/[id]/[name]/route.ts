import { DriveError, hasDrive, readPhoto } from "@/lib/server/drive";

const no = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** A photo from Google Drive. A photo never changes under the same address, so browsers and Vercel may keep it. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params;
  if (!hasDrive() || !/^[\w-]{10,100}$/.test(id) || !/^[a-z0-9-]+\.(webp|png|jpg)$/.test(name)) return no(404);
  try {
    const { type, bytes } = await readPhoto(id);
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch (e) {
    if (e instanceof DriveError && e.message === "gone") return no(404);
    console.error("photo", e instanceof Error ? e.message : e);
    return no(502);
  }
}
