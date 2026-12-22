import Link from "next/link";
import PageShell from "@/components/courses/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="mx-auto max-w-[1360px] px-[clamp(20px,4.5vw,64px)] py-24">
        <h1 className="brand-type text-[clamp(38px,6vw,76px)] font-bold leading-none tracking-[-0.03em]">This page doesn&apos;t exist.</h1>
        <p className="mt-5 max-w-xl text-lg text-[#4a5578]">The link may be old or mistyped. Go back home, or find a course.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="site-cta">Go to the home page</Link>
          <Link href="/courses" className="rounded-xl px-5 py-3 font-semibold text-[#1244f0] underline underline-offset-4">See all courses</Link>
        </div>
      </section>
    </PageShell>
  );
}
