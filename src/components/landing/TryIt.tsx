"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import Practice from "@/components/study/Practice";
import { useStudy } from "@/lib/study";

/** A real practice question, playable before signing up. */
export default function TryIt() {
  const { user } = useAuth();
  const study = useStudy(user?.uid);
  const n = study.solved.length;
  return (
    <section id="practice" className="lp-sec">
      <div className="lp-wrap lp-try">
        <div>
          <h2><span className="nb">Try one now.</span> It takes ten seconds.</h2>
          <p className="lp-lead">
            This is a real question from the Python practice set. Pick an answer and you will see why it is right or wrong.
            You don&apos;t need an account.
          </p>
          <p className="lp-after" role="status">
            {n > 0 && !user && (
              <>
                You have solved {n}.{" "}
                <Link href="/signup" className="lp-link">
                  Create an account to keep your score
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="lp-quiz">
          <Practice study={study} />
        </div>
      </div>
    </section>
  );
}
