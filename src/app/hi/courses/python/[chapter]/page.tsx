import { ChapterPage, chapterMeta } from "@/components/learn/pages";
import { SLUGS } from "@/lib/python-course/info";

type Props = { params: Promise<{ chapter: string }> };
export const generateStaticParams = () => SLUGS.map((chapter) => ({ chapter }));
export const generateMetadata = async ({ params }: Props) => chapterMeta("hi", (await params).chapter);
export default async function Page({ params }: Props) {
  return <ChapterPage lang="hi" slug={(await params).chapter} />;
}
