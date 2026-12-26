import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("hi", "prompt-engineering");
export default function Page() {
  return <CoursePage lang="hi" course="prompt-engineering" />;
}
