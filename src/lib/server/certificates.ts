import { randomInt } from "node:crypto";
import { COURSE_IDS, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import type { Doc } from "./firebase";

export type CertStatus = "waiting" | "approved" | "rejected" | "cancelled";
export type Cert = { id: string; kind: CourseId | "workshop"; name: string; title: string; college: string; date: string; score: number; status: CertStatus; note: string; uid: string; email: string; asked: number; decided: number };

const str = (v: unknown) => (typeof v === "string" ? v : "");
export const toCert = (d: Doc): Cert => ({
  id: d.id, kind: d.kind === "workshop" || isLessonCourse(d.kind) ? d.kind : "python", name: str(d.name), title: str(d.title), college: str(d.college), date: str(d.date), score: Number(d.score ?? 0),
  status: (["waiting", "approved", "rejected", "cancelled"] as const).find((s) => s === d.status) ?? "waiting", note: str(d.note), uid: str(d.uid), email: str(d.email), asked: Number(d.asked ?? 0), decided: Number(d.decided ?? 0),
});

// No 0, O, 1 or I, so a number is easy to read from paper.
const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const newNumber = (kind: string) => `LA-${kind}-${Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;
const NUMBER = new RegExp(`^LA-(WS|${COURSE_IDS.map((c) => LESSONS[c].mark).join("|")})-[0-9A-Z]{7,8}$`);
export const isNumber = (v: string) => NUMBER.test(v);
