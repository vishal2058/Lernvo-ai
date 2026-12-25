import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("hi", "ai-fundamentals");
export default function Page() {
  return <CoursePage lang="hi" course="ai-fundamentals" />;
}
