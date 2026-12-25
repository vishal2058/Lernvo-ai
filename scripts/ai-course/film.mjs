// Films the AI Fundamentals videos from stage.html. Needs Chrome, ffmpeg and playwright-core.
// node scripts/ai-course/film.mjs AUDIO_FOLDER [slug.lang ...]   (add --stills to only save pictures)
import { spawn } from "child_process"; import { readFileSync, writeFileSync, mkdirSync, renameSync } from "fs"; import http from "http"; import path from "path"; import { fileURLToPath } from "url"; import { createRequire } from "module";
const { chromium } = createRequire(process.env.PW ?? import.meta.url)("playwright-core");
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), [audio, ...rest] = process.argv.slice(2);
const stills = rest.includes("--stills"), only = rest.filter((x) => !x.startsWith("--")), FPS = 30;
const film = JSON.parse(readFileSync(path.join(here, "film.json"))), plan = JSON.parse(readFileSync(path.join(audio, "plan.json")));
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff" };
const srv = http.createServer((q, r) => { try { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); r.setHeader("Content-Type", types[path.extname(f)] ?? "application/octet-stream"); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const url = `http://localhost:${srv.address().port}/scripts/ai-course/stage.html`, out = path.join(root, "public/course/ai-fundamentals/video"); mkdirSync(out, { recursive: true });
const jobs = film.flatMap((c) => ["en", "hi"].map((l) => [c, l])).filter(([c, l]) => !only.length || only.includes(`${c.slug}.${l}`));
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--force-color-profile=srgb"] });
async function worker() {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on("pageerror", (e) => console.error(String(e))); await p.goto(url); await p.waitForFunction(() => document.title === "ready"); const cdp = await p.context().newCDPSession(p);
  const shot = async (q = 90) => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: q })).data, "base64");
  for (let j; (j = jobs.shift()); ) {
    const [c, l] = j, id = `${c.slug}.${l}`, t0 = Date.now(), { starts: st, long } = plan[id];
    await p.evaluate(([c, l, s, n]) => setup(c, l, s, n), [c, l, st, long]);
    if (stills) { let i = 0; for (const [k, s] of st.entries()) for (const q of [0.45, 0.95]) { const e = st[k + 1] ?? long; await p.evaluate((t) => { seek(t); }, s + (e - s) * q); writeFileSync(path.join(audio, `still-${id}-${i++}.jpg`), await shot()); } continue; }
    const tmp = path.join(audio, `${id}.tmp.mp4`);
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-i", path.join(audio, `${id}.wav`), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "80k", "-ar", "48000", "-t", String(long), "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = 0; i < long * FPS; i++) {
      await p.evaluate((t) => { seek(t); }, i / FPS);
      if (!ff.stdin.write(await shot())) await new Promise((r) => ff.stdin.once("drain", r));
      if (i === 17) writeFileSync(path.join(out, `${id}.jpg`), await shot(80));
    }
    ff.stdin.end(); const code = await new Promise((r) => ff.on("close", r)); if (code) throw Error(`ffmpeg ${id}`);
    renameSync(tmp, path.join(out, `${id}.mp4`)); console.log(id, long, "s, filmed in", ((Date.now() - t0) / 1000) | 0, "s");
  }
  await p.close();
}
await Promise.all([worker(), worker()]); await b.close(); srv.close();
