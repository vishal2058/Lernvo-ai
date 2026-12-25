import { ChapterPage, chapterMeta } from "@/components/learn/pages";
import { SLUGS } from "@/lib/python-course/info";

type Props = { params: Promise<{ chapter: string }> };
// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export const generateStaticParams = () => SLUGS.map((chapter) => ({ chapter }));
export const generateMetadata = async ({ params }: Props) => chapterMeta("en", (await params).chapter);
export default async function Page({ params }: Props) {
  return <ChapterPage lang="en" slug={(await params).chapter} />;
}
