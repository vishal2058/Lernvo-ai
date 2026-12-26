import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("en", "prompt-engineering");
export default function Page() {
  return <CoursePage lang="en" course="prompt-engineering" />;
}
