import { answer, whoIs } from "@/lib/admin/auth";
import { chapterCount, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { getContent } from "@/lib/content";
import { newNumber, toCert } from "@/lib/server/certificates";
import { find, hasStorage, indiaDay, save, text } from "@/lib/server/firebase";

const mine = async (uid: string, course: CourseId) => (await find("certificates", { where: ["uid", "EQUAL", uid], limit: 20 })).map(toCert).find((c) => c.kind === course);
const forStudent = (c: NonNullable<Awaited<ReturnType<typeof mine>>>) => ({ id: c.id, name: c.name, score: c.score, date: c.date, status: c.status, note: c.note });

/** The certificate of the logged-in student for one course. Without a course it is Python. */
export async function GET(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  const course = new URL(request.url).searchParams.get("course") ?? "python";
  if (!isLessonCourse(course)) return answer({ error: "bad" }, 400);
  try {
    const c = await mine(who.sub, course);
    return answer({ certificate: c ? forStudent(c) : null });
  } catch {
    return answer({ off: true });
  }
}

export async function POST(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const course = b.course ?? "python";
  if (!isLessonCourse(course)) return answer({ error: "bad" }, 400);
  const name = text(b.name, 60);
  const score = Number(b.score);
  if (name.length < 2 || !Number.isInteger(score) || score < LESSONS[course].pass || score > chapterCount(course)) return answer({ error: "bad" }, 400);
  try {
    const old = await mine(who.sub, course);
    const now = Date.now();
    // An approved certificate cannot be renamed by the student. A refused one can be asked for again.
    if (old && (old.status === "approved" || old.status === "cancelled")) return answer({ certificate: forStudent(old) });
    const status = (await getContent()).CONTROL.certificates.approval ? "waiting" : "approved";
    const id = old?.id ?? newNumber(LESSONS[course].mark);
    const cert = { kind: course, title: LESSONS[course].title, college: "", name, score: Math.max(score, old?.score ?? 0), date: indiaDay(now), status, note: "", uid: who.sub, email: text(who.email, 120), asked: now, decided: status === "approved" ? now : 0 };
    await save([{ path: `certificates/${id}`, set: cert, whole: true }]);
    return answer({ certificate: forStudent({ ...toCert({ ...cert, id }) }) });
  } catch (e) {
    console.error("certificate", e instanceof Error ? e.message : e);
    return answer({ error: "server" }, 502);
  }
}
