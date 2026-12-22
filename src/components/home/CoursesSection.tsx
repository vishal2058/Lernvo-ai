"use client";

import CourseCatalog from "@/components/courses/CourseCatalog";
import Practice from "@/components/study/Practice";
import { useAuth } from "@/components/AuthProvider";
import { COURSES } from "@/lib/courses";
import { useStudy } from "@/lib/study";
import { Heading, card } from "./Sections";

/** Every course, then one Python question to try without logging in. */
export default function CoursesSection() {
  const { user } = useAuth();
  const study = useStudy(user?.uid);
  const toPractice = () => document.getElementById("practice")?.scrollIntoView({ behavior: "smooth", block: "center" });
  return (
    <>
      <section id="courses" className="scroll-mt-24 bg-white py-10 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
          <Heading
            eyebrow="All courses"
            title="Every technology, in one place"
            sub={`${COURSES.length} courses are on the way. Languages come first, starting with Python. Tap a course to see what it covers.`}
          />
          <div className="mt-6 sm:mt-10">
            <CourseCatalog short study={study} onPractice={toPractice} />
          </div>
        </div>
      </section>
      <section id="practice" className="mx-auto grid max-w-[1280px] scroll-mt-24 items-center gap-6 px-5 py-10 sm:py-16 sm:px-10 lg:grid-cols-2 lg:gap-14">
        <Heading
          center={false}
          eyebrow="Try it now"
          title="Can you solve this Python question?"
          sub="One tap to answer. No login needed. Log in later and your score comes with you."
        />
        <div className={`${card} p-5 sm:p-7`}>
          <Practice study={study} />
        </div>
      </section>
    </>
  );
}
