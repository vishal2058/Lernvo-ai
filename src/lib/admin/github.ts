// GitHub is the storage for text, in /content. Photos go to Google Drive (src/lib/server/drive.ts), or to
// /public/uploads until Drive is connected. One publish is one commit,
// and every commit makes Vercel build the website again.
import { checkPart, courseList, PARTS, partById, toFile, type Problem } from "@/lib/content/schema";

const REPO = process.env.GITHUB_REPO || "vishal2058/Lernvo-ai";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const token = () => process.env.GITHUB_CONTENT_TOKEN?.trim();
export const isSetUp = () => Boolean(token());

export class GitHubError extends Error {
  constructor(public status: number, text: string) {
    super(text);
  }
}

async function gh<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    cache: "no-store",
    headers: { Authorization: `Bearer ${token()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "lernvo-admin" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new GitHubError(res.status, ((await res.json().catch(() => ({}))) as { message?: string }).message ?? "GitHub error");
  return res.json() as Promise<T>;
}

/** What to tell the admin when GitHub says no. */
export function explain(e: unknown): { text: string; status: number } {
  if (e instanceof GitHubError) {
    if (e.status === 401) return { status: 502, text: "GitHub did not accept the key. It may have expired. Make a new one and put it in Vercel as GITHUB_CONTENT_TOKEN." };
    if (e.status === 403 || e.status === 404) return { status: 502, text: "The GitHub key cannot write to this project. Give it “Contents: Read and write” for Lernvo-ai." };
    if (e.status === 409 || e.status === 422) return { status: 409, text: "The website changed at the same moment. Press Publish again." };
  }
  console.error("admin", e);
  return { status: 502, text: "GitHub could not be reached. Try again in a minute. Your changes are still here." };
}

type Entry = { path: string; sha: string; type: string };
const head = async () => (await gh<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`)).object.sha;
const files = async (commit: string) => (await gh<Entry[]>(`/contents/content?ref=${commit}`)).filter((f) => f.type === "file");

/** Today's content, straight from GitHub, so it is right even while the website is still building. */
export async function readContent() {
  const commit = await head();
  const list = await files(commit);
  const base: Record<string, string> = {};
  const data: Record<string, unknown> = {};
  await Promise.all(
    PARTS.map(async (p) => {
      const file = list.find((f) => f.path === `content/${p.id}.json`);
      if (!file) throw new GitHubError(500, `content/${p.id}.json is missing`);
      const blob = await gh<{ content: string }>(`/git/blobs/${file.sha}`);
      base[p.id] = file.sha;
      data[p.id] = checkPart(p, JSON.parse(Buffer.from(blob.content, "base64").toString("utf8"))).data;
    })
  );
  return { data, base, commit };
}

/** Keeps one photo in GitHub. It joins the website with the next publish that uses it. */
export const saveImage = async (bytes: Buffer) => (await gh<{ sha: string }>("/git/blobs", { content: bytes.toString("base64"), encoding: "base64" })).sha;

export type Publish = { changes: Record<string, unknown>; base: Record<string, string>; images: { path: string; sha: string }[] };
export type Result = { ok: true; commit: string; base: Record<string, string>; data: Record<string, unknown> } | { ok: false; status: number; text: string; bad?: Problem[] };

export async function publish({ changes, base, images }: Publish): Promise<Result> {
  const write: Record<string, string> = {};
  const data: Record<string, unknown> = {};
  const bad: Problem[] = [];
  for (const [id, value] of Object.entries(changes)) {
    const p = partById(id);
    if (!p) return { ok: false, status: 400, text: "Unknown part." };
    const done = checkPart(p, value);
    bad.push(...done.bad.map((b) => ({ at: `${p.label} › ${b.at}`, text: b.text })));
    data[id] = done.data;
    write[`content/${id}.json`] = toFile(done.data);
    if (id === "courses") write["content/courses-list.json"] = toFile(courseList(done.data));
  }
  if (bad.length) return { ok: false, status: 422, text: "Please fix these first.", bad };
  if (!Object.keys(write).length) return { ok: false, status: 400, text: "There is nothing to publish." };

  const parent = await head();
  const now = await files(parent);
  for (const id of Object.keys(changes))
    if (now.find((f) => f.path === `content/${id}.json`)?.sha !== base[id])
      return { ok: false, status: 409, text: `“${partById(id)!.label}” was changed somewhere else, maybe on another phone or computer. Copy your new text, reload this page and add it again.` };

  const all = Object.values(write).join("\n");
  const photos = images.filter((i) => all.includes(`${i.path}`));
  const parentTree = (await gh<{ tree: { sha: string } }>(`/git/commits/${parent}`)).tree.sha;
  const tree = await gh<{ sha: string }>("/git/trees", {
    base_tree: parentTree,
    tree: [
      ...Object.entries(write).map(([path, content]) => ({ path, mode: "100644", type: "blob", content })),
      ...photos.map((i) => ({ path: `public${i.path}`, mode: "100644", type: "blob", sha: i.sha })),
    ],
  });
  const names = Object.keys(changes).map((id) => partById(id)!.label);
  const commit = await gh<{ sha: string }>("/git/commits", { message: `Admin: update ${names.join(", ")}`, tree: tree.sha, parents: [parent] });
  await gh(`/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false }, "PATCH");
  const after = await files(commit.sha);
  return { ok: true, commit: commit.sha, data, base: Object.fromEntries(Object.keys(changes).map((id) => [id, after.find((f) => f.path === `content/${id}.json`)!.sha])) };
}
