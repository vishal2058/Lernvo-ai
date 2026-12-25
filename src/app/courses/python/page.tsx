import { CoursePage, homeMeta } from "@/components/learn/pages";

export const metadata = homeMeta("en", "python");
export default function Page() {
  return <CoursePage lang="en" course="python" />;
}
