import { chapterCount, courseOfNumber, LESSONS, type CourseId } from "@/lib/lesson-courses";

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});

/** What is printed. `title` and `college` are for workshops; without them the number says which course it is. */
export type Printed = { id: string; name: string; date: string; score: number; title?: string; college?: string };

/** Draws the certificate, A4 on its side, and gives back a PNG address. */
export async function drawCertificate(c: Printed) {
  const W = 2000, H = 1414;
  const el = document.createElement("canvas");
  el.width = W;
  el.height = H;
  const g = el.getContext("2d")!;
  const sans = getComputedStyle(document.body).fontFamily;
  await document.fonts.load(`700 60px Mukta`, c.name).catch(() => {});
  const text = (s: string, y: number, font: string, color: string, x = W / 2, align: CanvasTextAlign = "center") => {
    g.font = font;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
  };
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);
  // blue corners
  const blue = g.createLinearGradient(0, 0, W, H);
  blue.addColorStop(0, "#0a4bff");
  blue.addColorStop(1, "#19b8ff");
  const corner = (pts: number[][], fill: string | CanvasGradient) => {
    g.fillStyle = fill;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
  };
  corner([[0, 0], [560, 0], [0, 400]], "#d9ebff");
  corner([[0, 0], [430, 0], [0, 300]], blue);
  corner([[W, H], [W - 560, H], [W, H - 400]], "#d9ebff");
  corner([[W, H], [W - 430, H], [W, H - 300]], blue);
  g.strokeStyle = "#c9a24a";
  g.lineWidth = 4;
  g.strokeRect(58, 58, W - 116, H - 116);
  g.lineWidth = 1.500;
  g.strokeRect(72, 72, W - 144, H - 144);

  const mark = await load("/logo-mark.png");
  const mw = 190, mh = (mw * mark.height) / mark.width;
  g.font = `700 62px ${sans}`;
  const brand = g.measureText("Lernvo AI").width;
  const left = (W - mw - 28 - brand) / 2;
  g.drawImage(mark, left, 150, mw, mh);
  text("Lernvo AI", 150 + mh / 2 + 22, `700 62px ${sans}`, "#0b1437", left + mw + 28, "left");

  text("Certificate of Completion", 420, `700 92px ${sans}`, "#0b1437");
  text("This certificate is given to", 512, `400 38px ${sans}`, "#47527a");
  let size = 116;
  do g.font = `700 ${(size -= 4)}px Mukta, ${sans}`;
  while (g.measureText(c.name).width > 1360 && size > 44);
  text(c.name, 670, g.font, "#0a4bff");
  g.fillStyle = "#c9a24a";
  g.fillRect(W / 2 - 480, 708, 960, 3);
  const workshop = c.id.startsWith("LA-WS-");
  const course = courseOfNumber(c.id);
  const parts = chapterCount(course);
  text(workshop ? "for taking part in the workshop" : "for successfully completing the", 786, `400 38px ${sans}`, "#47527a");
  let big = 70;
  const title = workshop ? c.title! : LESSONS[course].title;
  do g.font = `700 ${(big -= 4)}px ${sans}`;
  while (g.measureText(title).width > 1500 && big > 34);
  text(title, 872, g.font, "#0b1437");
  if (workshop) text(c.college ? `at ${c.college}` : "taught by Lernvo AI", 940, `400 34px ${sans}`, "#47527a");
  else text(`${parts} chapters, ${parts * 10} practice questions, and a final test score of ${c.score} out of ${parts}`, 940, `400 34px ${sans}`, "#47527a");

  const day = new Date(c.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  for (const [x, top, sub] of [[470, day, "Date"], [W - 470, "Lernvo AI", "Issued by, lernvoai.com"]] as const) {
    text(top, 1180, `600 38px ${sans}`, "#0b1437", x);
    g.fillStyle = "#b8c4de";
    g.fillRect(x - 190, 1200, 380, 2);
    text(sub, 1244, `400 28px ${sans}`, "#47527a", x);
  }
  // seal
  const sx = W / 2, sy = 1140;
  g.fillStyle = "#c9a24a";
  g.beginPath();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, r = i % 2 ? 98 : 112;
    g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  g.fill();
  g.fillStyle = "#fff7e2";
  g.beginPath();
  g.arc(sx, sy, 84, 0, 7);
  g.fill();
  const py = await load(workshop ? "/logo-mark.png" : LESSONS[course].logo);
  const ph = (96 * py.height) / py.width || 96;
  g.drawImage(py, sx - 48, sy - ph / 2, 96, ph);
  text(`Certificate number ${c.id}. Check it at lernvoai.com/verify`, 1310, `400 26px ${sans}`, "#6b7699");
  return el.toDataURL("image/png");
}
export function certificateId(uid: string, course: CourseId) {
  let h = 2166136261;
  for (const ch of `${uid}${course}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return `LA-${LESSONS[course].mark}-${(h >>> 0).toString(36).toUpperCase().padStart(7, "0")}`;
}
