// Films the course videos from stage.html. Needs Chrome, ffmpeg and playwright-core.
// node scripts/course/film.mjs AUDIO_FOLDER [slug.lang ...]   (add --stills to only save pictures)
import { spawn } from "child_process"; import { readFileSync, writeFileSync, mkdirSync, renameSync } from "fs"; import http from "http"; import path from "path"; import { fileURLToPath } from "url"; import { createRequire } from "module";
const { chromium } = createRequire(process.env.PW ?? import.meta.url)("playwright-core");
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), [audio, ...rest] = process.argv.slice(2);
const stills = rest.includes("--stills"), only = rest.filter((x) => !x.startsWith("--")), FPS = 30, N = 15 * FPS;
const film = JSON.parse(readFileSync(path.join(here, "film.json"))), plan = JSON.parse(readFileSync(path.join(audio, "plan.json")));
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff" };
const srv = http.createServer((q, r) => { try { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); r.setHeader("Content-Type", types[path.extname(f)] ?? "application/octet-stream"); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const url = `http://localhost:${srv.address().port}/scripts/course/stage.html`, out = path.join(root, "public/course/python/video"); mkdirSync(out, { recursive: true });
const jobs = film.flatMap((c) => ["en", "hi"].map((l) => [c, l])).filter(([c, l]) => !only.length || only.includes(`${c.slug}.${l}`));
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--force-color-profile=srgb"] });
async function worker() {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto(url); await p.waitForFunction(() => document.title === "ready"); const cdp = await p.context().newCDPSession(p);
  const shot = async (q = 92) => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: q })).data, "base64");
  for (let j; (j = jobs.shift()); ) {
    const [c, l] = j, id = `${c.slug}.${l}`, t0 = Date.now(), st = plan[id].starts;
    await p.evaluate(([c, l, s]) => setup(c, l, s), [c, l, st]);
    if (stills) { let i = 0; for (const t of [0.6, ...st.map((s, k) => (st[k + 1] ?? 14.9) - 0.4)]) { await p.evaluate((t) => { seek(t); }, t); writeFileSync(path.join(audio, `still-${id}-${i++}.jpg`), await shot()); } continue; }
    const tmp = path.join(audio, `${id}.tmp.mp4`);
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-i", path.join(audio, `${id}.wav`), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "23", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "80k", "-ar", "48000", "-t", "15", "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    let last = "", pic, drawn = 0;
    for (let i = 0; i < N; i++) {
      const sig = await p.evaluate((t) => { const s = seek(t); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i); return s.length + ":" + (h >>> 0); }, i / FPS);
      if (sig !== last) { pic = await shot(); last = sig; drawn++; }
      if (!ff.stdin.write(pic)) await new Promise((r) => ff.stdin.once("drain", r));
      if (i === 17) writeFileSync(path.join(out, `${id}.jpg`), await shot(80));
    }
    ff.stdin.end(); const code = await new Promise((r) => ff.on("close", r)); if (code) throw Error(`ffmpeg ${id}`);
    renameSync(tmp, path.join(out, `${id}.mp4`)); console.log(id, drawn, "pictures", ((Date.now() - t0) / 1000) | 0, "s");
  }
  await p.close();
}
await Promise.all([worker(), worker()]); await b.close(); srv.close();
