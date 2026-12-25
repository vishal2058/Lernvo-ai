import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("en", "ai-fundamentals");
export default function Page() {
  return <CoursePage lang="en" course="ai-fundamentals" />;
}
