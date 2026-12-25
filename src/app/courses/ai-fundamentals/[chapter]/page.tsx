import { ChapterPage, chapterMeta } from "@/components/learn/pages";
import { LESSONS } from "@/lib/lesson-courses";

type Props = { params: Promise<{ chapter: string }> };
// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export const generateStaticParams = () => LESSONS["ai-fundamentals"].slugs.map((chapter) => ({ chapter }));
export const generateMetadata = async ({ params }: Props) => chapterMeta("en", (await params).chapter, "ai-fundamentals");
export default async function Page({ params }: Props) {
  return <ChapterPage lang="en" course="ai-fundamentals" slug={(await params).chapter} />;
}
