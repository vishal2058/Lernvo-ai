// Makes the article pictures: `node scripts/articles/render.mjs` (all) or with article ids. Needs playwright-core and Google Chrome.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
const root = process.cwd(), out = join(root, "public/front/articles");
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".woff2": "font/woff2" };
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, "http://x").pathname); const b = await readFile(join(root, p)); r.setHeader("content-type", TYPES[extname(p)] ?? "application/octet-stream"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(4555, "127.0.0.1");
await mkdir(join(out, "share"), { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const want = process.argv.slice(2);
const posts = JSON.parse(await readFile("content/posts.json", "utf8")).map((p) => p.id);
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.on("pageerror", (e) => console.log("ERROR", e.message));
for (const id of want.length ? want.filter((w) => posts.includes(w)) : posts) {
  await page.goto(`http://127.0.0.1:4555/scripts/articles/covers.html?id=${id}`);
  await page.waitForFunction(() => document.title === "ready", null, { timeout: 90000 });
  const data = await page.evaluate(() => document.querySelector("canvas").toDataURL("image/png").split(",")[1]);
  // the jpg is for links shared in WhatsApp and LinkedIn
  await sharp(Buffer.from(data, "base64")).resize(1200, 675).jpeg({ quality: 82, mozjpeg: true }).toFile(join(out, "share", `${id}.jpg`));
  await sharp(Buffer.from(data, "base64")).resize(1600, 900).webp({ quality: 84 }).toFile(join(out, `${id}.webp`));
  console.log(id);
}
const figs = await browser.newPage({ viewport: { width: 800, height: 450 }, deviceScaleFactor: 2 });
try {
  await figs.goto("http://127.0.0.1:4555/scripts/articles/figures.html"); await figs.evaluate(() => document.fonts.ready);
  for (const el of await figs.$$("figure")) { const n = await el.getAttribute("id"); if (want.length && !want.includes(n)) continue; await sharp(await el.screenshot()).webp({ quality: 88 }).toFile(join(out, `${n}.webp`)); console.log("figure", n); }
} catch (e) { console.log(e.message); }
await browser.close(); server.close();
