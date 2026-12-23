"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

/** All courses, inside the student dashboard. */
const MY_COURSES = "/dashboard#view-catalog";

/**
 * A link that needs a student account. Without a login it opens the login page first,
 * and after the login the student lands on the course list in the dashboard.
 * The normal address stays in the link, so search engines still find the course page.
 */
export default function CourseLink({ href, to = MY_COURSES, className, label, children }: { href: string; /** Where a logged-in student goes. */ to?: string; className?: string; label?: string; children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  return (
    <Link
      href={href}
      className={className}
      aria-label={label}
      prefetch={false}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        router.push(user ? to : `/login?next=${encodeURIComponent(MY_COURSES)}`);
      }}
    >
      {children}
    </Link>
  );
}
