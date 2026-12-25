import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("hi", "python");
export default function Page() {
  return <CoursePage lang="hi" course="python" />;
}
