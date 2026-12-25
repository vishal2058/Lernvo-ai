"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { openWith } from "@/lib/content/open";
import type { Course } from "@/lib/courses";

type Data = { courses: Course[]; games: boolean; faq: boolean };
const Site = createContext<Data>({ courses: [], games: true, faq: true });

/** Hands the course list and the switches of the admin panel to the parts of a page that run in the browser. */
export const SiteData = ({ children, ...data }: Data & { children: ReactNode }) => <Site.Provider value={data}>{children}</Site.Provider>;

export function useSite() {
  const d = useContext(Site);
  return useMemo(
    () => ({ COURSES: d.courses, COURSE_GROUPS: [...new Set(d.courses.map((c) => c.group))], courseById: (id: string) => d.courses.find((c) => c.id === id), isOpen: openWith(d) }),
    [d]
  );
}
