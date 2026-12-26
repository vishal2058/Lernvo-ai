// Films the videos of a course from stage.html in 1080p. Needs Chrome, ffmpeg and playwright-core.
// node scripts/lessons/film.mjs prompt-engineering AUDIO_FOLDER [slug.lang ...]   (--stills saves pictures only and lists text that does not fit)
import { spawn } from "child_process"; import { readFileSync, writeFileSync, mkdirSync, renameSync } from "fs"; import http from "http"; import path from "path"; import { fileURLToPath } from "url"; import { createRequire } from "module";
const { chromium } = createRequire(process.env.PW ?? import.meta.url)("playwright-core");
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), [course, audio, ...rest] = process.argv.slice(2);
const stills = rest.includes("--stills"), only = rest.filter((x) => !x.startsWith("--")), FPS = 30;
const read = (f) => JSON.parse(readFileSync(f)), film = read(path.join(here, course, "film.json")), { name } = read(path.join(here, course, "course.json")), plan = read(path.join(audio, "plan.json"));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff" };
const srv = http.createServer((q, r) => { try { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); r.setHeader("Content-Type", types[path.extname(f)] ?? "application/octet-stream"); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const url = `http://localhost:${srv.address().port}/scripts/lessons/stage.html?course=${course}`, out = path.join(root, "public/course", course, "video"); mkdirSync(out, { recursive: true });
const jobs = film.flatMap((c) => ["en", "hi"].map((l) => [c, l])).filter(([c, l]) => !only.length || only.includes(`${c.slug}.${l}`));
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--force-color-profile=srgb"] });
async function worker() {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on("pageerror", (e) => console.error(String(e))); await p.goto(url); await p.waitForFunction(() => document.title === "ready", null, { timeout: 20000 }); const cdp = await p.context().newCDPSession(p);
  const shot = async (q = 90) => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: q, clip: { x: 0, y: 0, width: 1280, height: 720, scale: stills ? 1 : 1.5 } })).data, "base64");
  for (let j; (j = jobs.shift()); ) {
    const [c, l] = j, id = `${c.slug}.${l}`, t0 = Date.now(), { beats, long } = plan[id];
    await p.evaluate(([c, l, s, n]) => setup(c, l, s, n), [c, l, plan[id], name]);
    if (stills) { const S = beats.map((x) => x[0][0] - 0.4).concat(long), bad = new Set(); let i = 0;
      for (let k = 0; k < beats.length; k++) for (const q of [0.4, 0.7, 0.97]) { const m = await p.evaluate((t) => { seek(t); return misfits(); }, S[k] + (S[k + 1] - S[k]) * q); m.forEach((x) => bad.add(`${k + 1}: ${x}`)); writeFileSync(path.join(audio, `still-${id}-${String(i++).padStart(2, "0")}.jpg`), await shot(80)); }
      if (bad.size) console.log(id, "does not fit:\n  " + [...bad].join("\n  ")); continue; }
    const tmp = path.join(audio, `${id}.tmp.mp4`);
    const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-i", path.join(audio, `${id}.wav`), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "25", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ar", "48000", "-t", String(long), "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = 0; i < long * FPS; i++) { await p.evaluate((t) => { seek(t); }, i / FPS); if (!ff.stdin.write(await shot(92))) await new Promise((r) => ff.stdin.once("drain", r)); }
    ff.stdin.end(); const code = await new Promise((r) => ff.on("close", r)); if (code) throw Error(`ffmpeg ${id}`);
    renameSync(tmp, path.join(out, `${id}.mp4`));
    await new Promise((r) => spawn("ffmpeg", ["-loglevel", "error", "-y", "-ss", "1.0", "-i", path.join(out, `${id}.mp4`), "-frames:v", "1", "-vf", "scale=1280:720", "-q:v", "4", path.join(out, `${id}.jpg`)]).on("close", r));
    console.log(id, long, "s, filmed in", ((Date.now() - t0) / 1000) | 0, "s");
  }
  await p.close();
}
await Promise.all([worker(), worker()]); await b.close(); srv.close();
